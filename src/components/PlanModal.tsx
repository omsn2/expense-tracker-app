import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { type Plan } from '../db/database';
import './PlanModal.css';

interface PlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    plan?: Plan;
}

const PlanModal: React.FC<PlanModalProps> = ({ isOpen, onClose, plan }) => {
    const { addPlan, updatePlan } = useApp();

    const [title, setTitle] = useState(plan?.title || '');
    const [description, setDescription] = useState(plan?.description || '');
    const [type, setType] = useState<Plan['type']>(plan?.type || 'goal');
    const [startDate, setStartDate] = useState(
        plan?.startDate ? new Date(plan.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    );
    const [endDate, setEndDate] = useState(
        plan?.endDate ? new Date(plan.endDate).toISOString().split('T')[0] : ''
    );
    const [budget, setBudget] = useState(plan?.budget?.toString() || '');

    const types = [
        { value: 'trip', label: 'Trip', icon: '✈️', color: '#3b82f6' },
        { value: 'event', label: 'Event', icon: '🎉', color: '#8b5cf6' },
        { value: 'goal', label: 'Goal', icon: '🎯', color: '#10b981' },
        { value: 'project', label: 'Project', icon: '📋', color: '#f59e0b' },
        { value: 'budget', label: 'Budget', icon: '💰', color: '#f97316' },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        const start = new Date(startDate);
        const end = endDate ? new Date(endDate) : new Date(new Date(startDate).getTime() + 30 * 24 * 60 * 60 * 1000);

        // Calculate holidaysUsed only if it's a trip
        let holidaysUsed = 0;
        if (type === 'trip') {
            const { calculateWorkingDays } = await import('../utils/helpers');
            holidaysUsed = calculateWorkingDays(start, end);
        }

        const planData = {
            title: title.trim(),
            description: description.trim(),
            type,
            startDate: start,
            endDate: end,
            budget: budget ? parseFloat(budget) : 0,
            spent: plan?.spent || 0,
            currency: 'INR',
            status: 'planning' as const,
            checklist: plan?.checklist || [],
            itinerary: plan?.itinerary || [],
            notes: '',
            tags: [],
            holidaysUsed: holidaysUsed,
        };

        try {
            if (plan?.id) {
                // If the user manually edited holidaysUsed in a future version, we might want to keep it.
                // For now, let's recalculate if the dates changed or if it's new.
                // However, the user might have custom holidays.
                // The requirement says "deduction should happen by considering plan include public holidays and weekend saturday sunday holidays".
                // This implies automatic calculation logic.
                await updatePlan(plan.id, planData);
            } else {
                await addPlan(planData);
            }
            resetForm();
            onClose();
        } catch (error) {
            console.error('Failed to save plan:', error);
            alert(error instanceof Error ? error.message : 'Failed to save plan');
        }
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setType('goal');
        setStartDate(new Date().toISOString().split('T')[0]);
        setEndDate('');
        setBudget('');
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-backdrop" onClick={onClose} />
            <div className="modal-container plan-modal">
                <div className="modal-header">
                    <h2>{plan ? 'Edit Plan' : 'Create Plan'}</h2>
                    <button className="modal-close" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="title">Plan Title *</label>
                        <input
                            id="title"
                            type="text"
                            className="input"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Trip to Goa"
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
                            placeholder="Add details about your plan..."
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label>Type</label>
                        <div className="type-grid">
                            {types.map((t) => (
                                <button
                                    key={t.value}
                                    type="button"
                                    className={`type-btn ${type === t.value ? 'active' : ''}`}
                                    onClick={() => setType(t.value as Plan['type'])}
                                    style={{ '--type-color': t.color } as React.CSSProperties}
                                >
                                    <span className="type-icon">{t.icon}</span>
                                    <span className="type-label">{t.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="startDate">Start Date *</label>
                            <input
                                id="startDate"
                                type="date"
                                className="input"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="endDate">End Date</label>
                            <input
                                id="endDate"
                                type="date"
                                className="input"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="budget">Budget (₹)</label>
                        <input
                            id="budget"
                            type="number"
                            className="input"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            placeholder="0"
                            min="0"
                            step="100"
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {plan ? 'Update Plan' : 'Create Plan'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default PlanModal;
