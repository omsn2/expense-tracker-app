import React from 'react';
import { DollarSign, CheckSquare, Map, BookOpen } from 'lucide-react';
import './AddModal.css';

interface AddModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddTransaction: () => void;
    onAddTask: () => void;
    onAddPlan: () => void;
    onAddDiary: () => void;
}

const AddModal: React.FC<AddModalProps> = ({
    isOpen,
    onClose,
    onAddTransaction,
    onAddTask,
    onAddPlan,
    onAddDiary
}) => {
    if (!isOpen) return null;

    const options = [
        {
            id: 'transaction',
            icon: DollarSign,
            label: 'Transaction',
            onClick: () => {
                onAddTransaction();
                onClose();
            }
        },
        {
            id: 'task',
            icon: CheckSquare,
            label: 'Task',
            onClick: () => {
                onAddTask();
                onClose();
            }
        },
        {
            id: 'plan',
            icon: Map,
            label: 'Plan',
            onClick: () => {
                onAddPlan();
                onClose();
            }
        },
        {
            id: 'diary',
            icon: BookOpen,
            label: 'Diary',
            onClick: () => {
                onAddDiary();
                onClose();
            }
        }
    ];

    return (
        <>
            <div className="add-modal-backdrop" onClick={onClose} />
            <div className="add-modal">
                <div className="add-modal-options">
                    {options.map((option) => {
                        const Icon = option.icon;
                        return (
                            <button
                                key={option.id}
                                className="add-option-btn"
                                onClick={option.onClick}
                            >
                                <Icon className="add-option-icon" size={28} />
                                <span className="add-option-label">{option.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </>
    );
};

export default AddModal;
