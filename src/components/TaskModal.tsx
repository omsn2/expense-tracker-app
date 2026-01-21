import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { type Task } from '../db/database';
import './TaskModal.css';

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    task?: Task;
}

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, task }) => {
    const { addTask, updateTask } = useApp();

    const [title, setTitle] = useState(task?.title || '');
    const [description, setDescription] = useState(task?.description || '');
    const [category, setCategory] = useState<Task['category']>(task?.category || 'personal');
    const [priority, setPriority] = useState<Task['priority']>(task?.priority || 'medium');
    const [dueDate, setDueDate] = useState(
        task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    );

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        const taskData = {
            title: title.trim(),
            description: description.trim(),
            category,
            priority,
            status: 'pending' as const,
            dueDate: dueDate ? new Date(dueDate) : undefined,
            tags: [],
        };

        try {
            if (task?.id) {
                await updateTask(task.id, taskData);
            } else {
                await addTask(taskData);
            }
            resetForm();
            onClose();
        } catch (error) {
            console.error('Failed to save task:', error);
            alert(error instanceof Error ? error.message : 'Failed to save task');
        }
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setCategory('personal');
        setPriority('medium');
        setDueDate('');
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-backdrop" onClick={onClose} />
            <div className="modal-container task-modal">
                <div className="modal-header">
                    <h2>{task ? 'Edit Task' : 'Create Task'}</h2>
                    <button className="modal-close" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="title">Task Title *</label>
                        <input
                            id="title"
                            type="text"
                            className="input"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Buy groceries"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            className="textarea"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add details about this task..."
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label>Category</label>
                        <div className="category-grid">
                            {categories.map((cat) => (
                                <button
                                    key={cat.value}
                                    type="button"
                                    className={`category-btn ${category === cat.value ? 'active' : ''}`}
                                    onClick={() => setCategory(cat.value as Task['category'])}
                                    style={{ '--category-color': cat.color } as React.CSSProperties}
                                >
                                    <span className="category-icon">{cat.icon}</span>
                                    <span className="category-label">{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Priority</label>
                            <div className="priority-buttons">
                                {priorities.map((pri) => (
                                    <button
                                        key={pri.value}
                                        type="button"
                                        className={`priority-btn ${priority === pri.value ? 'active' : ''}`}
                                        onClick={() => setPriority(pri.value as Task['priority'])}
                                        style={{ '--priority-color': pri.color } as React.CSSProperties}
                                    >
                                        {pri.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="dueDate">Due Date</label>
                            <input
                                id="dueDate"
                                type="date"
                                className="input"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {task ? 'Update Task' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default TaskModal;
