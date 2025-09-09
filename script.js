// Task Management System JavaScript

class TaskManager {
    constructor() {
        this.currentUser = null;
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuth();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Navigation tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Task form
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createTask();
        });

        // Modal events
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('saveTaskBtn').addEventListener('click', () => {
            this.saveTaskChanges();
        });

        document.getElementById('deleteTaskBtn').addEventListener('click', () => {
            this.deleteTask();
        });

        // Filter controls
        document.getElementById('statusFilter').addEventListener('change', () => {
            this.filterTasks();
        });

        document.getElementById('assigneeFilter').addEventListener('change', () => {
            this.filterTasks();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', () => {
            this.filterTasks();
        });

        // My tasks search functionality
        document.getElementById('myTasksSearchInput').addEventListener('input', () => {
            this.filterMyTasks();
        });

        // My tasks status filter
        document.getElementById('myTasksStatusFilter').addEventListener('change', () => {
            this.filterMyTasks();
        });

        // Status change handler for dev person field
        document.getElementById('modalTaskStatus').addEventListener('change', (e) => {
            this.toggleDevPersonField(e.target.value);
        });

        // Status change handler for form dev person field
        document.getElementById('taskPriority').addEventListener('change', (e) => {
            // This is a placeholder - we'll handle the form status change differently
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('taskModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }

    checkAuth() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser && ['admin1', 'rana', 'saleh', 'samiah'].includes(savedUser)) {
            this.currentUser = savedUser;
            this.showMainApp();
        } else {
            this.showLoginScreen();
        }
    }

    handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Simple static authentication
        if (['admin1', 'rana', 'saleh', 'samiah'].includes(username) && password === 'admin123') {
            this.currentUser = username;
            localStorage.setItem('currentUser', username);
            this.showMainApp();
        } else {
            alert('Invalid credentials. Use admin1, rana, saleh, or samiah with password admin123');
        }
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showLoginScreen();
    }

    showLoginScreen() {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
    }

    showMainApp() {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'flex';
        document.getElementById('currentUser').textContent = `Welcome, ${this.currentUser}`;
        this.loadDashboard();
        this.loadTasks();
        
        // Show developer field for new tasks since they start as pending-with-dev
        document.getElementById('devPersonGroup').style.display = 'block';
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        // Load content based on tab
        if (tabName === 'dashboard') {
            this.loadDashboard();
        } else if (tabName === 'my-tasks') {
            this.loadMyTasks();
        } else if (tabName === 'tasks') {
            this.loadTasks();
        } else if (tabName === 'add-task') {
            // Show developer field when switching to add task tab
            document.getElementById('devPersonGroup').style.display = 'block';
        }
    }

    createTask() {
        const title = document.getElementById('taskTitle').value;
        const description = document.getElementById('taskDescription').value;
        const priority = document.getElementById('taskPriority').value;
        const assignee = document.getElementById('taskAssignee').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const devPerson = document.getElementById('devPerson').value;

        if (!title.trim()) {
            alert('Please enter a task title');
            return;
        }

        const task = {
            id: Date.now().toString(),
            title: title.trim(),
            description: description.trim(),
            priority: priority,
            assignee: assignee,
            dueDate: dueDate,
            status: 'pending-with-dev',
            devPerson: devPerson.trim(),
            createdBy: this.currentUser,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.loadDashboard();
        this.loadTasks();
        this.resetTaskForm();

        // Show success message
        this.showNotification('Task created successfully!', 'success');
    }

    resetTaskForm() {
        document.getElementById('taskForm').reset();
        // Hide the developer field after reset
        document.getElementById('devPersonGroup').style.display = 'none';
    }

    loadDashboard() {
        let totalTasks, pendingWithDevTasks, resolvedTasks, closedTasks;
        
        if (this.currentUser === 'admin1') {
            // Admin sees all tasks
            totalTasks = this.tasks.length;
            pendingWithDevTasks = this.tasks.filter(task => task.status === 'pending-with-dev').length;
            resolvedTasks = this.tasks.filter(task => task.status === 'resolved').length;
            closedTasks = this.tasks.filter(task => task.status === 'closed').length;
        } else {
            // Other users see only their assigned tasks in dashboard stats
            const myTasks = this.tasks.filter(task => task.assignee === this.currentUser);
            totalTasks = myTasks.length;
            pendingWithDevTasks = myTasks.filter(task => task.status === 'pending-with-dev').length;
            resolvedTasks = myTasks.filter(task => task.status === 'resolved').length;
            closedTasks = myTasks.filter(task => task.status === 'closed').length;
        }

        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('pendingWithDevTasks').textContent = pendingWithDevTasks;
        document.getElementById('resolvedTasks').textContent = resolvedTasks;
        document.getElementById('closedTasks').textContent = closedTasks;

        // Load user's pending tasks
        this.loadMyPendingTasks();
        
        // Load recent tasks
        this.loadRecentTasks();
    }

    loadMyPendingTasks() {
        // Show user-specific pending tasks (admin sees all, others see only their assigned tasks)
        let myPendingTasks;
        if (this.currentUser === 'admin1') {
            myPendingTasks = this.tasks.filter(task => task.status === 'pending-with-dev');
        } else {
            myPendingTasks = this.tasks.filter(task => 
                task.assignee === this.currentUser && task.status === 'pending-with-dev'
            );
        }

        const container = document.getElementById('myPendingTasksList');
        
        if (myPendingTasks.length === 0) {
            const message = this.currentUser === 'admin1' 
                ? 'No pending tasks in the system'
                : 'You have no pending tasks';
            container.innerHTML = `<div class="empty-state"><i class="fas fa-tasks"></i><h3>${message}</h3><p>All caught up!</p></div>`;
            return;
        }

        container.innerHTML = myPendingTasks.map(task => this.createTaskHTML(task)).join('');
    }

    loadRecentTasks() {
        // Show all recent tasks for everyone
        const recentTasks = this.tasks
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        const container = document.getElementById('recentTasksList');
        
        if (recentTasks.length === 0) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-tasks"></i><h3>No tasks yet</h3><p>Create your first task to get started</p></div>`;
            return;
        }

        container.innerHTML = recentTasks.map(task => this.createTaskHTML(task)).join('');
    }

    loadTasks() {
        const container = document.getElementById('tasksList');
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-tasks"></i><h3>No tasks found</h3><p>Try adjusting your filters or create a new task</p></div>';
            return;
        }

        container.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
    }

    getFilteredTasks() {
        const statusFilter = document.getElementById('statusFilter').value;
        const assigneeFilter = document.getElementById('assigneeFilter').value;
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();

        // All users see all tasks in "All Tickets" tab
        return this.tasks.filter(task => {
            const statusMatch = statusFilter === 'all' || task.status === statusFilter;
            const assigneeMatch = assigneeFilter === 'all' || task.assignee === assigneeFilter;
            const searchMatch = searchTerm === '' || 
                task.title.toLowerCase().includes(searchTerm) ||
                task.description.toLowerCase().includes(searchTerm) ||
                (task.devPerson && task.devPerson.toLowerCase().includes(searchTerm));
            return statusMatch && assigneeMatch && searchMatch;
        });
    }

    filterTasks() {
        this.loadTasks();
    }

    loadMyTasks() {
        const container = document.getElementById('myTasksList');
        const filteredTasks = this.getFilteredMyTasks();
        
        if (filteredTasks.length === 0) {
            const message = this.currentUser === 'admin1' 
                ? 'No tasks assigned to you'
                : 'You have no assigned tasks';
            container.innerHTML = `<div class="empty-state"><i class="fas fa-tasks"></i><h3>${message}</h3><p>All caught up!</p></div>`;
            return;
        }

        container.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
    }

    getFilteredMyTasks() {
        const statusFilter = document.getElementById('myTasksStatusFilter').value;
        const searchTerm = document.getElementById('myTasksSearchInput').value.toLowerCase();

        // Show only tasks assigned to the current user
        let tasksToFilter = this.tasks.filter(task => task.assignee === this.currentUser);

        return tasksToFilter.filter(task => {
            const statusMatch = statusFilter === 'all' || task.status === statusFilter;
            const searchMatch = searchTerm === '' || 
                task.title.toLowerCase().includes(searchTerm) ||
                task.description.toLowerCase().includes(searchTerm) ||
                (task.devPerson && task.devPerson.toLowerCase().includes(searchTerm));
            return statusMatch && searchMatch;
        });
    }

    filterMyTasks() {
        this.loadMyTasks();
    }

    createTaskHTML(task) {
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No follow-up date';
        const createdDate = new Date(task.createdAt).toLocaleDateString();
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'closed';
        const devPersonText = task.devPerson ? ` | With: ${task.devPerson}` : '';

        return `
            <div class="task-item ${task.status}" onclick="taskManager.openTaskModal('${task.id}')">
                <div class="task-header">
                    <div>
                        <div class="task-title">${this.escapeHtml(task.title)}</div>
                        <div class="task-meta">
                            <span><i class="fas fa-user"></i> ${task.assignee}</span>
                            <span><i class="fas fa-calendar"></i> ${dueDate}</span>
                            <span><i class="fas fa-clock"></i> ${createdDate}</span>
                            ${isOverdue ? '<span style="color: var(--danger-red);"><i class="fas fa-exclamation-triangle"></i> Overdue</span>' : ''}
                        </div>
                    </div>
                    <div class="task-priority ${task.priority}">${task.priority}</div>
                </div>
                ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                <div class="task-footer">
                    <div class="task-status ${task.status}">${task.status.replace('-', ' ')}${devPersonText}</div>
                    <div>
                        <i class="fas fa-edit"></i>
                    </div>
                </div>
            </div>
        `;
    }

    openTaskModal(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        document.getElementById('modalTaskTitle').textContent = task.title;
        document.getElementById('modalTaskStatus').value = task.status;
        document.getElementById('modalTaskPriority').textContent = task.priority;
        document.getElementById('modalTaskAssignee').textContent = task.assignee;
        document.getElementById('modalTaskDueDate').textContent = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No follow-up date';
        document.getElementById('modalTaskCreated').textContent = new Date(task.createdAt).toLocaleDateString();
        document.getElementById('modalTaskDescription').textContent = task.description || 'No description';
        document.getElementById('modalDevPerson').value = task.devPerson || '';

        // Show/hide dev person field based on status
        this.toggleDevPersonField(task.status);

        // Store current task ID for saving changes
        document.getElementById('taskModal').dataset.taskId = taskId;

        document.getElementById('taskModal').style.display = 'block';
    }

    closeModal() {
        document.getElementById('taskModal').style.display = 'none';
    }

    saveTaskChanges() {
        const taskId = document.getElementById('taskModal').dataset.taskId;
        const newStatus = document.getElementById('modalTaskStatus').value;
        const devPerson = document.getElementById('modalDevPerson').value;

        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            task.devPerson = devPerson;
            task.updatedAt = new Date().toISOString();
            this.saveTasks();
            this.loadDashboard();
            this.loadTasks();
            this.closeModal();
            this.showNotification('Task updated successfully!', 'success');
        }
    }

    deleteTask() {
        if (!confirm('Are you sure you want to delete this task?')) return;

        const taskId = document.getElementById('taskModal').dataset.taskId;
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
        this.loadDashboard();
        this.loadTasks();
        this.closeModal();
        this.showNotification('Task deleted successfully!', 'success');
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? 'var(--accent-green)' : 'var(--secondary-blue)'};
            color: white;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 1001;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Check for overdue tasks and show reminders
    checkOverdueTasks() {
        const overdueTasks = this.tasks.filter(task => {
            return task.dueDate && 
                   new Date(task.dueDate) < new Date() && 
                   task.status !== 'closed';
        });

        if (overdueTasks.length > 0) {
            const message = `You have ${overdueTasks.length} overdue follow-up(s). Please check your task list.`;
            this.showNotification(message, 'warning');
        }
    }

    // Auto-refresh dashboard every 5 minutes
    startAutoRefresh() {
        setInterval(() => {
            if (this.currentUser) {
                this.loadDashboard();
                this.checkOverdueTasks();
            }
        }, 5 * 60 * 1000); // 5 minutes
    }

    // Toggle dev person field visibility based on status
    toggleDevPersonField(status) {
        const devPersonGroup = document.getElementById('devPersonGroup');
        const modalDevPersonRow = document.getElementById('modalDevPersonRow');
        
        if (status === 'pending-with-dev') {
            devPersonGroup.style.display = 'block';
            modalDevPersonRow.style.display = 'flex';
        } else {
            devPersonGroup.style.display = 'none';
            modalDevPersonRow.style.display = 'none';
        }
    }
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize the application
const taskManager = new TaskManager();

// Start auto-refresh
taskManager.startAutoRefresh();

// Check for overdue tasks on load
setTimeout(() => {
    taskManager.checkOverdueTasks();
}, 1000);
