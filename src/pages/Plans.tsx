import { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MapPin, Calendar, Edit2, Trash2, Plane, Target, Package, PieChart, Palmtree } from 'lucide-react';
import { type Plan } from '../db/database';
import { formatDate, formatCurrency } from '../utils/helpers';
import ConfirmDialog from '../components/ConfirmDialog';
import './Plans.css';

const Plans: React.FC<{ onEdit: (id: number) => void }> = ({ onEdit }) => {
    const { plans, holidayBalance, updateHolidayBalance, deletePlan } = useApp();
    const [activeSection, setActiveSection] = useState<'budgets' | 'holidays' | 'plans'>('budgets');
    const [isHolidayFormOpen, setIsHolidayFormOpen] = useState(false);
    const [filterStatus, setFilterStatus] = useState<'all' | 'planning' | 'confirmed' | 'ongoing' | 'completed'>('all');
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; planId: number | null }>({ isOpen: false, planId: null });

    // Holiday balance form
    const [totalDays, setTotalDays] = useState('20');
    const [usedDays, setUsedDays] = useState('0');

    const planTypes = [
        { value: 'trip', label: 'Trip', icon: Plane, color: '#3b82f6' },
        { value: 'event', label: 'Event', icon: Calendar, color: '#8b5cf6' },
        { value: 'goal', label: 'Goal', icon: Target, color: '#10b981' },
        { value: 'project', label: 'Project', icon: Package, color: '#f59e0b' },
        { value: 'budget', label: 'Budget', icon: PieChart, color: '#f97316' },
    ];

    // Initialize holiday balance if not exists
    useEffect(() => {
        if (!holidayBalance) {
            updateHolidayBalance({ totalDays: 20, usedDays: 0, plannedDays: 0 });
        }
    }, [holidayBalance, updateHolidayBalance]);

    // Filter plans
    const filteredPlans = useMemo(() => {
        return plans.filter(plan => {
            if (filterStatus === 'all') return true;
            return plan.status === filterStatus;
        });
    }, [plans, filterStatus]);

    // Group plans by status
    const activePlans = filteredPlans.filter(p => ['planning', 'confirmed', 'ongoing'].includes(p.status));
    const completedPlans = filteredPlans.filter(p => p.status === 'completed');

    // Calculate total planned days
    const plannedDays = useMemo(() => {
        return plans
            .filter(p => (p.status === 'confirmed' || p.status === 'planning') && p.type === 'trip')
            .reduce((sum, p) => sum + p.holidaysUsed, 0);
    }, [plans]);

    const handleHolidaySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await updateHolidayBalance({
                totalDays: parseInt(totalDays),
                usedDays: parseInt(usedDays),
                plannedDays,
            });
            setIsHolidayFormOpen(false);
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Failed to update holiday balance');
        }
    };

    const handleDelete = (id: number) => {
        setDeleteConfirm({ isOpen: true, planId: id });
    };

    const confirmDelete = async () => {
        if (deleteConfirm.planId) {
            try {
                await deletePlan(deleteConfirm.planId);
                setDeleteConfirm({ isOpen: false, planId: null });
            } catch (error) {
                alert(error instanceof Error ? error.message : 'Failed to delete plan');
                setDeleteConfirm({ isOpen: false, planId: null });
            }
        }
    };

    const cancelDelete = () => {
        setDeleteConfirm({ isOpen: false, planId: null });
    };

    const getTypeConfig = (planType: Plan['type']) => {
        return planTypes.find(t => t.value === planType) || planTypes[0];
    };

    const calculateDuration = (start: Date, end: Date) => {
        const days = Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24));
        return days + 1;
    };

    const availableDays = (holidayBalance?.totalDays || 20) - (holidayBalance?.usedDays || 0) - plannedDays;

    return (
        <div className="plans-container">
            <header className="plans-header">
                <div>
                    <h1 className="gradient-text">Plans</h1>
                    <p className="text-secondary">Budgets, Holidays & Trips</p>
                </div>
            </header>

            {/* Section Tabs */}
            <div className="section-tabs">
                <button
                    className={`section-tab ${activeSection === 'budgets' ? 'active' : ''}`}
                    onClick={() => setActiveSection('budgets')}
                >
                    <PieChart size={18} />
                    <span>Budgets</span>
                </button>
                <button
                    className={`section-tab ${activeSection === 'holidays' ? 'active' : ''}`}
                    onClick={() => setActiveSection('holidays')}
                >
                    <Palmtree size={18} />
                    <span>Holidays</span>
                </button>
                <button
                    className={`section-tab ${activeSection === 'plans' ? 'active' : ''}`}
                    onClick={() => setActiveSection('plans')}
                >
                    <MapPin size={18} />
                    <span>Plans</span>
                </button>
            </div>

            {/* Budgets Section */}
            {activeSection === 'budgets' && (
                <div className="section-content fade-in">
                    <div className="empty-state glass-panel">
                        <PieChart size={48} className="text-primary" />
                        <h3>Budget Management</h3>
                        <p className="text-secondary text-sm">View and manage your spending budgets by category</p>
                    </div>
                </div>
            )}

            {/* Holidays Section */}
            {activeSection === 'holidays' && (
                <div className="section-content fade-in">
                    {/* Holiday Balance Card */}
                    <div className="holiday-balance-card glass-panel">
                        <div className="holiday-header">
                            <h3>Holiday Balance {new Date().getFullYear()}</h3>
                            <button className="btn-icon" onClick={() => {
                                setTotalDays((holidayBalance?.totalDays || 20).toString());
                                setUsedDays((holidayBalance?.usedDays || 0).toString());
                                setIsHolidayFormOpen(true);
                            }}>
                                <Edit2 size={18} />
                            </button>
                        </div>

                        <div className="holiday-circle-stats">
                            <div className="circle-stat">
                                <svg viewBox="0 0 36 36" className="circular-chart blue">
                                    <path className="circle-bg"
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <path className="circle"
                                        strokeDasharray={`${((holidayBalance?.usedDays || 0) / (holidayBalance?.totalDays || 20)) * 100}, 100`}
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <text x="18" y="20.35" className="percentage">{holidayBalance?.usedDays || 0}</text>
                                </svg>
                                <span className="label">Used</span>
                            </div>

                            <div className="circle-stat">
                                <svg viewBox="0 0 36 36" className="circular-chart green">
                                    <path className="circle-bg"
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <path className="circle"
                                        strokeDasharray={`${(availableDays / (holidayBalance?.totalDays || 20)) * 100}, 100`}
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <text x="18" y="20.35" className="percentage">{availableDays}</text>
                                </svg>
                                <span className="label">Available</span>
                            </div>

                            <div className="circle-stat">
                                <svg viewBox="0 0 36 36" className="circular-chart orange">
                                    <path className="circle-bg"
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <path className="circle"
                                        strokeDasharray={`${(plannedDays / (holidayBalance?.totalDays || 20)) * 100}, 100`}
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <text x="18" y="20.35" className="percentage">{plannedDays}</text>
                                </svg>
                                <span className="label">Planned</span>
                            </div>
                        </div>

                        <div className="total-days-badge">
                            <span>Total Annual Leave: <strong>{holidayBalance?.totalDays || 20} Days</strong></span>
                        </div>
                    </div>

                    {/* Holiday Form */}
                    {isHolidayFormOpen && (
                        <div className="modal-backdrop" onClick={() => setIsHolidayFormOpen(false)}>
                            <div className="modal-container" onClick={e => e.stopPropagation()}>
                                <div className="modal-header">
                                    <h3>Update Holiday Balance</h3>
                                    <button className="btn-icon" onClick={() => setIsHolidayFormOpen(false)}>
                                        <Trash2 size={20} style={{ opacity: 0 }} /> {/* Spacer */}
                                        ✕
                                    </button>
                                </div>
                                <form onSubmit={handleHolidaySubmit} className="plan-form">
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label htmlFor="totalDays">Total Days</label>
                                            <input
                                                id="totalDays"
                                                type="number"
                                                className="input"
                                                value={totalDays}
                                                onChange={(e) => setTotalDays(e.target.value)}
                                                min="0"
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="usedDays">Used Days</label>
                                            <input
                                                id="usedDays"
                                                type="number"
                                                className="input"
                                                value={usedDays}
                                                onChange={(e) => setUsedDays(e.target.value)}
                                                min="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="form-actions">
                                        <button type="button" className="btn btn-secondary" onClick={() => setIsHolidayFormOpen(false)}>
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn btn-primary">
                                            Update
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Plans Section */}
            {activeSection === 'plans' && (
                <div className="section-content fade-in">
                    {/* Filters */}
                    <div className="plan-filters-scroll">
                        {['all', 'planning', 'confirmed', 'ongoing', 'completed'].map(status => (
                            <button
                                key={status}
                                className={`filter-pill ${filterStatus === status ? 'active' : ''}`}
                                onClick={() => setFilterStatus(status as any)}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Plans List */}
                    <div className="plans-list">
                        {filteredPlans.length === 0 ? (
                            <div className="empty-state glass-panel">
                                <MapPin size={48} className="text-muted" />
                                <p>No plans found</p>
                                <p className="text-secondary text-sm">Tap the + button to create a new plan</p>
                            </div>
                        ) : (
                            <>
                                {activePlans.length > 0 && (
                                    <div className="plan-section">
                                        <h3 className="section-title">Active Plans <span className="count">{activePlans.length}</span></h3>
                                        {activePlans.map((plan) => {
                                            const typeConfig = getTypeConfig(plan.type);
                                            const Icon = typeConfig.icon;
                                            const duration = calculateDuration(plan.startDate, plan.endDate);
                                            const budgetUsed = plan.budget > 0 ? (plan.spent / plan.budget) * 100 : 0;

                                            return (
                                                <div key={plan.id} className="plan-card glass-panel">
                                                    <div className="plan-card-header">
                                                        <div className="plan-icon-wrapper" style={{ background: `linear-gradient(135deg, ${typeConfig.color}, ${typeConfig.color}dd)` }}>
                                                            <Icon size={20} color="white" />
                                                        </div>
                                                        <div className="plan-main-info">
                                                            <div className="plan-title-row">
                                                                <h4>{plan.title}</h4>
                                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                                    <button className="btn-icon" onClick={() => onEdit(plan.id!)} aria-label="Edit">
                                                                        <Edit2 size={16} />
                                                                    </button>
                                                                    <button className="btn-icon delete-btn" onClick={() => handleDelete(plan.id!)} aria-label="Delete">
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            {plan.destination && (
                                                                <p className="plan-destination">
                                                                    <MapPin size={12} />
                                                                    {plan.destination}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="plan-details-grid">
                                                        <div className="detail-item">
                                                            <Calendar size={14} className="text-secondary" />
                                                            <span>{formatDate(plan.startDate)} • {duration}d</span>
                                                        </div>
                                                        {plan.type === 'trip' && plan.holidaysUsed > 0 && (
                                                            <div className="detail-item">
                                                                <Palmtree size={14} className="text-secondary" />
                                                                <span>{plan.holidaysUsed} days off</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {plan.budget > 0 && (
                                                        <div className="budget-section">
                                                            <div className="budget-labels">
                                                                <span className="text-xs text-secondary">Budget Status</span>
                                                                <span className="text-xs font-medium">{formatCurrency(plan.spent, plan.currency)} / {formatCurrency(plan.budget, plan.currency)}</span>
                                                            </div>
                                                            <div className="progress-bar-thin">
                                                                <div
                                                                    className="progress-fill"
                                                                    style={{
                                                                        width: `${Math.min(budgetUsed, 100)}%`,
                                                                        backgroundColor: budgetUsed > 100 ? '#ef4444' : typeConfig.color
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div className="status-tag-wrapper">
                                                        <span className={`status-pill ${plan.status}`}>{plan.status}</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {completedPlans.length > 0 && (
                                    <div className="plan-section">
                                        <h3 className="section-title">History <span className="count">{completedPlans.length}</span></h3>
                                        {completedPlans.map((plan) => {
                                            const typeConfig = getTypeConfig(plan.type);
                                            const Icon = typeConfig.icon;

                                            return (
                                                <div key={plan.id} className="plan-card glass-panel completed">
                                                    <div className="plan-card-header">
                                                        <div className="plan-icon-wrapper grayscale">
                                                            <Icon size={20} color="white" />
                                                        </div>
                                                        <div className="plan-main-info">
                                                            <h4>{plan.title}</h4>
                                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                                <button className="btn-icon" onClick={() => onEdit(plan.id!)} aria-label="Edit">
                                                                    <Edit2 size={16} />
                                                                </button>
                                                                <button className="btn-icon delete-btn" onClick={() => handleDelete(plan.id!)} aria-label="Delete">
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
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
                </div>
            )}

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                title="Delete Plan"
                message="Are you sure you want to delete this plan? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="danger"
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />
        </div>
    );
};

export default Plans;
