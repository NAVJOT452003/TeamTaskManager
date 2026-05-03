const API_URL = '/api';

class App {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user'));
        this.init();
    }

    init() {
        this.setupEventListeners();
        if (this.token && this.user) {
            this.showMainLayout();
            this.loadDashboard();
        } else {
            this.showAuthLayout();
        }
    }

    setupEventListeners() {
        // Auth forms
        document.getElementById('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('login-form').classList.add('view-hidden');
            document.getElementById('register-form').classList.remove('view-hidden');
            document.getElementById('auth-subtitle').innerText = "Create a new account";
        });
        document.getElementById('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('register-form').classList.add('view-hidden');
            document.getElementById('login-form').classList.remove('view-hidden');
            document.getElementById('auth-subtitle').innerText = "Sign in to your account";
        });

        document.getElementById('login-form').addEventListener('submit', this.handleLogin.bind(this));
        document.getElementById('register-form').addEventListener('submit', this.handleRegister.bind(this));
        document.getElementById('logout-btn').addEventListener('click', this.handleLogout.bind(this));

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                const targetId = e.currentTarget.getAttribute('data-target');
                document.querySelectorAll('.content-area > .view').forEach(view => view.classList.add('view-hidden'));
                document.getElementById(targetId).classList.remove('view-hidden');
                
                if (targetId === 'dashboard-view') this.loadDashboard();
                if (targetId === 'projects-view') this.loadProjects();
                if (targetId === 'tasks-view') this.loadTasks();
            });
        });

        // Modals
        document.getElementById('create-project-form').addEventListener('submit', this.handleCreateProject.bind(this));
        document.getElementById('create-task-form').addEventListener('submit', this.handleCreateTask.bind(this));
        document.getElementById('update-status-form').addEventListener('submit', this.handleUpdateStatus.bind(this));
    }

    async apiCall(endpoint, method = 'GET', body = null) {
        const headers = { 'Content-Type': 'application/json' };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = { method, headers };
        if (body) config.body = JSON.stringify(body);

        try {
            const response = await fetch(`${API_URL}${endpoint}`, config);
            const data = await response.json();
            
            if (response.status === 401) {
                this.handleLogout();
                this.showToast('Session expired, please login again', 'error');
                return null;
            }
            
            if (!response.ok) {
                throw new Error(data.message || 'API request failed');
            }
            return data;
        } catch (error) {
            this.showToast(error.message, 'error');
            return null;
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        if (type === 'error') icon = 'exclamation-circle';
        
        toast.innerHTML = `<i class="fa-solid fa-${icon}"></i> <span>${message}</span>`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Layout Management
    showAuthLayout() {
        document.getElementById('main-layout').classList.add('view-hidden');
        document.getElementById('auth-layout').classList.remove('view-hidden');
    }

    showMainLayout() {
        document.getElementById('auth-layout').classList.add('view-hidden');
        document.getElementById('main-layout').classList.remove('view-hidden');
        
        document.getElementById('current-username').innerText = this.user.username;
        document.getElementById('current-role').innerText = this.user.role;

        if (this.user.role !== 'admin') {
            document.querySelectorAll('.admin-only').forEach(el => el.classList.add('view-hidden'));
        } else {
            document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('view-hidden'));
        }
    }

    // Modals
    showModal(id) {
        document.getElementById(id).classList.remove('view-hidden');
        if (id === 'task-modal') {
            this.populateTaskModalOptions();
        }
    }
    
    hideModal(id) {
        document.getElementById(id).classList.add('view-hidden');
    }

    openStatusModal(id, currentStatus) {
        document.getElementById('update-task-id').value = id;
        document.getElementById('update-task-status').value = currentStatus;
        this.showModal('status-modal');
    }

    // Auth
    async handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        const data = await this.apiCall('/auth/login', 'POST', { username, password });
        if (data && data.token) {
            this.token = data.token;
            this.user = data.user;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            this.showToast('Login successful', 'success');
            this.showMainLayout();
            this.loadDashboard();
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;
        const role = document.getElementById('reg-role').value;

        const data = await this.apiCall('/auth/register', 'POST', { username, password, role });
        if (data) {
            this.showToast('Registration successful! Please login.', 'success');
            document.getElementById('show-login').click();
        }
    }

    handleLogout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.showAuthLayout();
    }

    // Dashboard
    async loadDashboard() {
        const data = await this.apiCall('/dashboard');
        if (data) {
            document.getElementById('stat-total').innerText = data.total_tasks;
            document.getElementById('stat-completed').innerText = data.completed;
            document.getElementById('stat-inprogress').innerText = data.in_progress;
            document.getElementById('stat-overdue').innerText = data.overdue;
        }

        const tasks = await this.apiCall('/tasks');
        if (tasks) {
            const list = document.getElementById('dashboard-tasks-list');
            list.innerHTML = '';
            
            const recentTasks = tasks.slice(-5).reverse();
            if (recentTasks.length === 0) {
                list.innerHTML = '<p>No tasks found.</p>';
            }
            recentTasks.forEach(task => {
                const item = document.createElement('div');
                item.className = 'glass-panel';
                item.style.padding = '1.2rem';
                item.style.marginBottom = '1rem';
                
                const statusClass = task.status.replace(' ', '');
                item.innerHTML = `
                    <div class="flex-between">
                        <div>
                            <h4 style="margin-bottom: 0.3rem;">${task.title}</h4>
                            <p style="font-size: 0.85rem; margin: 0;"><i class="fa-solid fa-briefcase"></i> ${task.project_name || 'N/A'}</p>
                        </div>
                        <span class="status-badge status-${statusClass}">${task.status}</span>
                    </div>
                `;
                list.appendChild(item);
            });
        }
    }

    // Projects
    async loadProjects() {
        const projects = await this.apiCall('/projects');
        if (projects) {
            const grid = document.getElementById('projects-grid');
            grid.innerHTML = '';
            
            if (projects.length === 0) {
                grid.innerHTML = '<p>No projects available.</p>';
                return;
            }

            projects.forEach(p => {
                const card = document.createElement('div');
                card.className = 'project-card glass-panel';
                let deleteBtn = '';
                if (this.user.role === 'admin') {
                    deleteBtn = `<button class="btn btn-icon btn-danger" onclick="app.handleDeleteProject('${p.id}')" title="Delete Project"><i class="fa-solid fa-trash"></i></button>`;
                }
                card.innerHTML = `
                    <div class="flex-between">
                        <h3>${p.name}</h3>
                        ${deleteBtn}
                    </div>
                    <p>${p.description || 'No description provided.'}</p>
                    <div class="project-meta">
                        <span><i class="fa-solid fa-list-check"></i> ${p.task_count} Tasks</span>
                        <span class="link" onclick="app.loadTasksForProject('${p.id}')">View Tasks <i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;
                grid.appendChild(card);
            });
        }
    }

    async handleDeleteProject(id) {
        if (!confirm('Are you sure you want to delete this project and all its tasks?')) return;
        const data = await this.apiCall(`/projects/${id}`, 'DELETE');
        if (data) {
            this.showToast('Project deleted', 'success');
            this.loadProjects();
        }
    }

    async handleCreateProject(e) {
        e.preventDefault();
        const name = document.getElementById('proj-name').value;
        const description = document.getElementById('proj-desc').value;

        const data = await this.apiCall('/projects', 'POST', { name, description });
        if (data) {
            this.showToast('Project created successfully', 'success');
            this.hideModal('project-modal');
            document.getElementById('create-project-form').reset();
            this.loadProjects();
        }
    }

    // Tasks
    async loadTasks() {
        const tasks = await this.apiCall('/tasks');
        this.renderTasksTable(tasks);
    }
    
    loadTasksForProject(projectId) {
        document.querySelector('[data-target="tasks-view"]').click();
        this.apiCall('/tasks').then(tasks => {
            if (tasks) {
                const filtered = tasks.filter(t => String(t.project_id) === String(projectId));
                this.renderTasksTable(filtered);
            }
        });
    }

    renderTasksTable(tasks) {
        const tbody = document.getElementById('tasks-table-body');
        tbody.innerHTML = '';
        
        if (!tasks || tasks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2rem;">No tasks found.</td></tr>';
            return;
        }

        tasks.forEach(t => {
            const statusClass = t.status.replace(' ', '');
            const tr = document.createElement('tr');
            
            let actions = `<button class="btn btn-icon btn-secondary" onclick="app.openStatusModal('${t.id}', '${t.status}')" title="Update Status"><i class="fa-solid fa-pen"></i></button>`;
            
            if (this.user.role === 'admin') {
                actions += ` <button class="btn btn-icon btn-danger" onclick="app.handleDeleteTask('${t.id}')" title="Delete Task"><i class="fa-solid fa-trash"></i></button>`;
            }

            tr.innerHTML = `
                <td><strong>${t.title}</strong><br><small class="text-muted">${t.description || ''}</small></td>
                <td>${t.project_name || 'N/A'}</td>
                <td>${t.assigned_user || 'Unassigned'}</td>
                <td>${t.due_date || 'N/A'}</td>
                <td><span class="status-badge status-${statusClass}">${t.status}</span></td>
                <td>${actions}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    async handleDeleteTask(id) {
        if (!confirm('Are you sure you want to delete this task?')) return;
        const data = await this.apiCall(`/tasks/${id}`, 'DELETE');
        if (data) {
            this.showToast('Task deleted', 'success');
            this.loadTasks();
        }
    }

    async populateTaskModalOptions() {
        const projects = await this.apiCall('/projects');
        const projSelect = document.getElementById('task-project');
        projSelect.innerHTML = '';
        if (projects) {
            projects.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.id;
                opt.textContent = p.name;
                projSelect.appendChild(opt);
            });
        }

        const users = await this.apiCall('/auth/users');
        const userSelect = document.getElementById('task-assignee');
        userSelect.innerHTML = '<option value="">Unassigned</option>';
        if (users) {
            users.forEach(u => {
                const opt = document.createElement('option');
                opt.value = u.id;
                opt.textContent = `${u.username} (${u.role})`;
                userSelect.appendChild(opt);
            });
        }
    }

    async handleCreateTask(e) {
        e.preventDefault();
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-desc').value;
        const project_id = document.getElementById('task-project').value;
        const assigned_to = document.getElementById('task-assignee').value;
        const due_date = document.getElementById('task-due').value;

        const body = { title, description, project_id };
        if (assigned_to) body.assigned_to = assigned_to;
        if (due_date) body.due_date = due_date;

        const data = await this.apiCall('/tasks', 'POST', body);
        if (data) {
            this.showToast('Task created successfully', 'success');
            this.hideModal('task-modal');
            document.getElementById('create-task-form').reset();
            this.loadTasks();
        }
    }

    async handleUpdateStatus(e) {
        e.preventDefault();
        const id = document.getElementById('update-task-id').value;
        const status = document.getElementById('update-task-status').value;

        const data = await this.apiCall(`/tasks/${id}`, 'PUT', { status });
        if (data) {
            this.showToast('Task status updated', 'success');
            this.hideModal('status-modal');
            if (!document.getElementById('tasks-view').classList.contains('view-hidden')) {
                this.loadTasks();
            } else {
                this.loadDashboard();
            }
        }
    }
}

// Initialize App
const app = new App();
