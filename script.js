const authSection = document.querySelector('.auth-section');
const authContainer = document.querySelector('.auth-container');
const dashboard = document.querySelector('.dashboard');
const welcomeText = document.querySelector('#Welcome-Text');
const profileSection = document.querySelector('.profile-section');
const accountSettings = document.querySelector('.account-settings');
const taskInput = document.querySelector('#taskInput');
const addTaskBtn = document.querySelector('#addBtn');
const taskContainer = document.querySelector('#taskContainer');

let users = getStoredUsers();
let currentUserEmail = localStorage.getItem('currentUserEmail') || '';

if (!currentUserEmail && JSON.parse(localStorage.getItem('isLoggedin')) && users.length === 1) {
    currentUserEmail = users[0].email;
    localStorage.setItem('currentUserEmail', currentUserEmail);
}

init();

function init() {
    renderAuth();
    renderApp();
}

function getStoredUsers() {
    return JSON.parse(localStorage.getItem('userData')) || [];
}

function saveUsers() {
    localStorage.setItem('userData', JSON.stringify(users));
}

function getCurrentUser() {
    return users.find(user => user.email === currentUserEmail) || null;
}

function setCurrentUser(email) {
    currentUserEmail = email;
    localStorage.setItem('currentUserEmail', email);
    localStorage.setItem('isLoggedin', JSON.stringify(Boolean(email)));
}

function renderAuth(mode = users.length ? 'signin' : 'signup') {
    if (mode === 'signup') {
        authContainer.innerHTML = `
            <div class="auth-header">
                <h1>Sign up</h1>
                <p>Welcome to Task Manager</p>
            </div>
            <form id="auth-form" data-mode="signup">
                <label class="input-label" for="name-input">Name</label>
                <input type="text" placeholder="Name" id="name-input" name="name" autocomplete="name" required>

                <label class="input-label" for="email-input">Email Address</label>
                <input type="email" placeholder="Email Address" id="email-input" name="email" autocomplete="email" required>

                <label class="input-label" for="password-input">Password</label>
                <input type="password" placeholder="Password" id="password-input" name="password" autocomplete="new-password" required>

                <button type="submit">Sign up</button>
            </form>
            <span>Already have an account? <a href="#" data-auth-mode="signin">Login</a></span>
        `;
        return;
    }

    authContainer.innerHTML = `
        <div class="auth-header">
            <h1>Sign in</h1>
            <p>Welcome back</p>
        </div>
        <form id="auth-form" data-mode="signin">
            <label class="input-label" for="email-input">Email Address</label>
            <input type="email" placeholder="Email Address" id="email-input" name="email" autocomplete="email" required>

            <label class="input-label" for="password-input">Password</label>
            <input type="password" placeholder="Password" id="password-input" name="password" autocomplete="current-password" required>

            <button type="submit">Sign in</button>
        </form>
        <div class="auth-links">
            <a href="#" data-auth-mode="signup">Create account</a>
            <a href="#" data-auth-mode="reset">Reset credentials</a>
        </div>
    `;
}

function renderResetForm() {
    const user = getCurrentUser() || users[0];

    authContainer.innerHTML = `
        <div class="auth-header">
            <h1>Reset Password</h1>
            <p>Update your saved login</p>
        </div>
        <form id="auth-form" data-mode="reset">
            <label class="input-label" for="email-input">Email Address</label>
            <input type="email" placeholder="Email Address" id="email-input" name="email" autocomplete="email" value="${escapeAttribute(user?.email || '')}" required>

            <label class="input-label" for="password-input">New Password</label>
            <input type="password" placeholder="New Password" id="password-input" name="password" autocomplete="new-password" required>

            <button type="submit">Save</button>
        </form>
        <span>Remembered it? <a href="#" data-auth-mode="signin">Sign in</a></span>
    `;
}

function renderApp() {
    const user = getCurrentUser();

    if (!user) {
        authSection.style.display = 'flex';
        dashboard.classList.add('is-locked');
        welcomeText.textContent = '';
        taskContainer.innerHTML = '';
        return;
    }

    authSection.style.display = 'none';
    dashboard.classList.remove('is-locked');
    welcomeText.textContent = `Welcome, ${user.userName}`;
    renderTasks();
}

function escapeAttribute(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
}

function getUserTasks() {
    const user = getCurrentUser();
    return user?.tasks || [];
}

function saveUserTasks(tasks) {
    const user = getCurrentUser();

    if (!user) {
        return;
    }

    user.tasks = tasks;
    saveUsers();
}

function renderTasks() {
    const tasks = getUserTasks();
    taskContainer.innerHTML = '';

    if (!tasks.length) {
        taskContainer.innerHTML = '<p class="empty-state">No tasks yet.</p>';
        return;
    }

    tasks.forEach(task => {
        const taskRow = document.createElement('div');
        taskRow.className = 'task';
        taskRow.dataset.id = task.id;

        const taskTitle = document.createElement('span');
        taskTitle.textContent = task.title;

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'secondary-btn';
        editBtn.textContent = 'Edit';
        editBtn.dataset.action = 'edit';

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'danger-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.dataset.action = 'delete';

        actions.append(editBtn, deleteBtn);
        taskRow.append(taskTitle, actions);
        taskContainer.append(taskRow);
    });
}

authContainer.addEventListener('click', event => {
    const link = event.target.closest('[data-auth-mode]');

    if (!link) {
        return;
    }

    event.preventDefault();

    if (link.dataset.authMode === 'reset') {
        renderResetForm();
        return;
    }

    renderAuth(link.dataset.authMode);
});

authContainer.addEventListener('submit', event => {
    event.preventDefault();

    const form = event.target;
    const mode = form.dataset.mode;
    const formData = new FormData(form);
    const email = formData.get('email')?.trim().toLowerCase();
    const password = formData.get('password')?.trim();

    if (!email || !password) {
        alert('Please fill all the fields');
        return;
    }

    if (mode === 'signup') {
        const userName = formData.get('name')?.trim();

        if (!userName) {
            alert('Please enter your name');
            return;
        }

        if (users.some(user => user.email === email)) {
            alert('An account with this email already exists');
            return;
        }

        users.push({ userName, email, password, tasks: [] });
        saveUsers();
        setCurrentUser(email);
        renderApp();
        return;
    }

    if (mode === 'signin') {
        const user = users.find(item => item.email === email && item.password === password);

        if (!user) {
            alert('Invalid email or password');
            return;
        }

        setCurrentUser(user.email);
        renderApp();
        return;
    }

    if (mode === 'reset') {
        const user = getCurrentUser() || users.find(item => item.email === email);

        if (!user) {
            alert('No account found with that email');
            return;
        }

        user.password = password;
        setCurrentUser(user.email);
        saveUsers();
        renderApp();
    }
});

profileSection.addEventListener('click', event => {
    const clickedProfile = event.target.closest('#Profile');
    const clickedLogout = event.target.closest('#Logout');
    const clickedDelete = event.target.closest('#Delete');

    if (clickedProfile) {
        const isOpen = accountSettings.classList.toggle('is-open');
        clickedProfile.setAttribute('aria-expanded', String(isOpen));
        return;
    }

    if (clickedLogout) {
        setCurrentUser('');
        accountSettings.classList.remove('is-open');
        renderAuth('signin');
        renderApp();
        return;
    }

    if (clickedDelete) {
        if (!confirm('Delete this account and its tasks?')) {
            return;
        }

        users = users.filter(user => user.email !== currentUserEmail);
        saveUsers();
        setCurrentUser('');
        accountSettings.classList.remove('is-open');
        renderAuth(users.length ? 'signin' : 'signup');
        renderApp();
    }
});

document.addEventListener('click', event => {
    if (!profileSection.contains(event.target)) {
        accountSettings.classList.remove('is-open');
        profileSection.querySelector('#Profile').setAttribute('aria-expanded', 'false');
    }
});

addTaskBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        addTask();
    }
});

taskContainer.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    const taskRow = event.target.closest('.task');

    if (!button || !taskRow) {
        return;
    }

    const tasks = getUserTasks();
    const task = tasks.find(item => item.id === taskRow.dataset.id);

    if (!task) {
        return;
    }

    if (button.dataset.action === 'delete') {
        saveUserTasks(tasks.filter(item => item.id !== task.id));
        renderTasks();
        return;
    }

    const updatedTask = prompt('Update task', task.title);

    if (updatedTask === null) {
        return;
    }

    const title = updatedTask.trim();

    if (!title) {
        alert('Please enter a task');
        return;
    }

    task.title = title;
    saveUserTasks(tasks);
    renderTasks();
});

function addTask() {
    const title = taskInput.value.trim();

    if (!getCurrentUser()) {
        alert('Please sign in first');
        return;
    }

    if (!title) {
        alert('Please enter a task');
        return;
    }

    const tasks = getUserTasks();
    tasks.push({
        id: createId(),
        title
    });

    saveUserTasks(tasks);
    taskInput.value = '';
    renderTasks();
}

function createId() {
    if (window.crypto?.randomUUID) {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
