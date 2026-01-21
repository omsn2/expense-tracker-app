import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, Circle, Clock, AlertCircle, Trash2, Calendar, Edit2 } from 'lucide-react';
import { type Task } from '../db/database';
import { formatDate } from '../utils/helpers';
import ConfirmDialog from '../components/ConfirmDialog';
import './Tasks.css';

const Tasks: React.FC<{ onEdit: (id: number) => void }> = ({ onEdit }) => {
    const { tasks, deleteTask, toggleTaskStatus } = useApp();
    const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
    const [filterPriority, setFilterPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; taskId: number | null }>({ isOpen: false, taskId: null });

    const categories = [
        { value: 'work', label: 'Work', icon: '💼', color: '#3b82f6' },
        { value: 'personal', label: 'Personal', icon: '👤', color: '#8b5cf6' },
        { value: 'health', label: 'Health', icon: '❤️', color: '#ef4444' },
        { value: 'shopping', label: 'Shopping', icon: '🛒', color: '#10b981' },
        { value: 'finance', label: 'Finance', icon: '💰', color: '#f59e0b' },
        { value: 'other', label: 'Other', icon: '📌', color: '#6b7280' },
    ];

    const priorities = [
        { value: 'high', label: 'High', color: '#ef4444' },
        { value: 'medium', label: 'Medium', color: '#f59e0b' },
        { value: 'low', label: 'Low', color: '#10b981' },
    ];

    // Filter tasks
    const filteredTasks = useMemo(() => {
        return tasks.filter(task => {
            const statusMatch = filterStatus === 'all' || task.status === filterStatus;
            const priorityMatch = filterPriority === 'all' || task.priority === filterPriority;
            return statusMatch && priorityMatch;
        });
    }, [tasks, filterStatus, filterPriority]);

    // Group tasks
    const pendingTasks = filteredTasks.filter(t => t.status !== 'completed');
    const completedTasks = filteredTasks.filter(t => t.status === 'completed');

    const handleDelete = (id: number) => {
        setDeleteConfirm({ isOpen: true, taskId: id });
    };

    const confirmDelete = async () => {
        if (deleteConfirm.taskId) {
            try {
                await deleteTask(deleteConfirm.taskId);
                setDeleteConfirm({ isOpen: false, taskId: null });
            } catch (error) {
                alert(error instanceof Error ? error.message : 'Failed to delete task');
                setDeleteConfirm({ isOpen: false, taskId: null });
            }
        }
    };

    const cancelDelete = () => {
        setDeleteConfirm({ isOpen: false, taskId: null });
    };

    const handleToggleStatus = async (id: number) => {
        try {
            await toggleTaskStatus(id);
        } catch (error) {
            console.error('Failed to toggle task status:', error);
        }
    };

    const getCategoryConfig = (cat: Task['category']) => {
        return categories.find(c => c.value === cat) || categories[categories.length - 1];
    };

    const getPriorityConfig = (pri: Task['priority']) => {
        return priorities.find(p => p.value === pri) || priorities[1];
    };

    const isOverdue = (task: Task) => {
        if (!task.dueDate || task.status === 'completed') return false;
        return new Date(task.dueDate) < new Date();
    };

    return (
        <div className="tasks-container">
            <header className="tasks-header">
                <div>
                    <h1 className="gradient-text">Tasks</h1>
                    <p className="text-secondary">Manage your daily tasks</p>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="task-stats">
                <div className="stat-card">
                    <div className="stat-icon pending">
                        <Clock size={20} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Pending</span>
                        <span className="stat-value">{pendingTasks.length}</span>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon completed">
                        <CheckCircle2 size={20} />
                    </div>
                    <div className="stat-content">
                        <span className="stat-label">Completed</span>
                        <span className="stat-value">{completedTasks.length}</span>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="task-filters">
                <div className="filter-group">
                    <button
                        className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('all')}
                    >
                        All
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('pending')}
                    >
                        Pending
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('completed')}
                    >
                        Completed
                    </button>
                </div>
                <div className="filter-group">
                    <button
                        className={`filter-btn priority ${filterPriority === 'all' ? 'active' : ''}`}
                        onClick={() => setFilterPriority('all')}
                    >
                        All Priority
                    </button>
                    <button
                        className={`filter-btn priority high ${filterPriority === 'high' ? 'active' : ''}`}
                        onClick={() => setFilterPriority('high')}
                    >
                        High
                    </button>
                    <button
                        className={`filter-btn priority medium ${filterPriority === 'medium' ? 'active' : ''}`}
                        onClick={() => setFilterPriority('medium')}
                    >
                        Medium
                    </button>
                    <button
                        className={`filter-btn priority low ${filterPriority === 'low' ? 'active' : ''}`}
                        onClick={() => setFilterPriority('low')}
                    >
                        Low
                    </button>
                </div>
            </div>


            {/* Task List */}
            <div className="tasks-list">
                {filteredTasks.length === 0 ? (
                    <div className="empty-state">
                        <CheckCircle2 size={48} />
                        <p>No tasks found</p>
                        <p className="text-secondary text-sm">Create your first task to get started</p>
                    </div>
                ) : (
                    <>
                        {pendingTasks.length > 0 && (
                            <div className="task-section">
                                <h3 className="section-title">Pending Tasks ({pendingTasks.length})</h3>
                                {pendingTasks.map((task) => {
                                    const categoryConfig = getCategoryConfig(task.category);
                                    const priorityConfig = getPriorityConfig(task.priority);
                                    const overdue = isOverdue(task);

                                    return (
                                        <div key={task.id} className={`task-card ${overdue ? 'overdue' : ''}`}>
                                            <div className="task-checkbox">
                                                <button
                                                    className="checkbox-btn"
                                                    onClick={() => handleToggleStatus(task.id!)}
                                                    aria-label="Mark as complete"
                                                >
                                                    <Circle size={24} />
                                                </button>
                                            </div>
                                            <div className="task-content">
                                                <div className="task-header">
                                                    <h4>{task.title}</h4>
                                                    <div className="task-actions">
                                                        <button className="btn-icon" onClick={() => handleDelete(task.id!)}>
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                                {task.description && <p className="task-description">{task.description}</p>}
                                                <div className="task-meta">
                                                    <span className="task-category" style={{ backgroundColor: categoryConfig.color }}>
                                                        {categoryConfig.icon} {categoryConfig.label}
                                                    </span>
                                                    <span className="task-priority" style={{ color: priorityConfig.color }}>
                                                        {priorityConfig.label}
                                                    </span>
                                                    {task.dueDate && (
                                                        <span className={`task-due ${overdue ? 'overdue' : ''}`}>
                                                            {overdue && <AlertCircle size={14} />}
                                                            <Calendar size={14} />
                                                            {formatDate(task.dueDate)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {completedTasks.length > 0 && (
                            <div className="task-section">
                                <h3 className="section-title">Completed Tasks ({completedTasks.length})</h3>
                                {completedTasks.map((task) => {
                                    const categoryConfig = getCategoryConfig(task.category);

                                    return (
                                        <div key={task.id} className="task-card completed">
                                            <div className="task-checkbox">
                                                <button
                                                    className="checkbox-btn checked"
                                                    onClick={() => handleToggleStatus(task.id!)}
                                                    aria-label="Mark as pending"
                                                >
                                                    <CheckCircle2 size={24} />
                                                </button>
                                            </div>
                                            <div className="task-content">
                                                <div className="task-header">
                                                    <h4>{task.title}</h4>
                                                    <div className="task-actions">
                                                        <button className="btn-icon" onClick={() => onEdit(task.id!)} aria-label="Edit">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button className="btn-icon" onClick={() => handleDelete(task.id!)} aria-label="Delete">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                                {task.description && <p className="task-description">{task.description}</p>}
                                                <div className="task-meta">
                                                    <span className="task-category" style={{ backgroundColor: categoryConfig.color }}>
                                                        {categoryConfig.icon} {categoryConfig.label}
                                                    </span>
                                                    {task.completedAt && (
                                                        <span className="task-completed-at text-sm">
                                                            Completed {formatDate(task.completedAt)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
            </div>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                title="Delete Task"
                message="Are you sure you want to delete this task? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="danger"
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />
        </div>
    );
};

export default Tasks;
