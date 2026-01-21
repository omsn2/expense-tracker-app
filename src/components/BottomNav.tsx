import React from 'react';
import { Home, CheckSquare, Map, BookOpen, Plus } from 'lucide-react';
import './BottomNav.css';

interface BottomNavProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    onQuickAddClick: () => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, onQuickAddClick }) => {
    const navItems = [
        { id: 'home', icon: Home, label: 'Home' },
        { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
        { id: 'add', icon: Plus, label: 'Add', isAction: true },
        { id: 'plans', icon: Map, label: 'Plans' },
        { id: 'diary', icon: BookOpen, label: 'Diary' },
    ];

    return (
        <nav className="bottom-nav">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                    <button
                        key={item.id}
                        className={`bottom-nav-item ${isActive ? 'active' : ''} ${item.isAction ? 'action-item' : ''}`}
                        onClick={() => item.isAction ? onQuickAddClick() : onTabChange(item.id)}
                        aria-label={item.label}
                    >
                        <Icon size={22} />
                        <span className="bottom-nav-label">{item.label}</span>
                    </button>
                );
            })}
        </nav>
    );
};

export default BottomNav;
