import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, Calendar, Smile, Meh, Frown, Angry, AlertCircle, Edit2 } from 'lucide-react';
import { type DiaryEntry } from '../db/database';
import { formatDate } from '../utils/helpers';
import ConfirmDialog from '../components/ConfirmDialog';
import './Diary.css';

const Diary: React.FC<{ onEdit: (id: number) => void }> = ({ onEdit }) => {
    const { diaryEntries, deleteDiaryEntry } = useApp();
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; entryId: number | null }>({ isOpen: false, entryId: null });

    const moodOptions = [
        { value: 'great', label: 'Great', icon: Smile, color: '#10b981' },
        { value: 'good', label: 'Good', icon: Smile, color: '#3b82f6' },
        { value: 'okay', label: 'Okay', icon: Meh, color: '#6b7280' },
        { value: 'bad', label: 'Bad', icon: Frown, color: '#f59e0b' },
        { value: 'terrible', label: 'Terrible', icon: Angry, color: '#ef4444' },
    ];

    const handleDelete = (id: number) => {
        setDeleteConfirm({ isOpen: true, entryId: id });
    };

    const confirmDelete = async () => {
        if (deleteConfirm.entryId) {
            try {
                await deleteDiaryEntry(deleteConfirm.entryId);
                setDeleteConfirm({ isOpen: false, entryId: null });
            } catch (error) {
                alert(error instanceof Error ? error.message : 'Failed to delete entry');
                setDeleteConfirm({ isOpen: false, entryId: null });
            }
        }
    };

    const cancelDelete = () => {
        setDeleteConfirm({ isOpen: false, entryId: null });
    };

    const getMoodConfig = (entryMood: DiaryEntry['mood']) => {
        return moodOptions.find(m => m.value === entryMood) || moodOptions[2];
    };

    return (
        <div className="diary-container">
            <header className="diary-header">
                <div>
                    <h1 className="gradient-text">Personal Diary</h1>
                    <p className="text-secondary">Your daily journal and thoughts</p>
                </div>
            </header>

            {/* Entries List */}
            <div className="diary-entries">
                {diaryEntries.length === 0 ? (
                    <div className="empty-state">
                        <AlertCircle size={48} />
                        <p>No diary entries yet</p>
                        <p className="text-secondary text-sm">Start journaling your thoughts and feelings</p>
                    </div>
                ) : (
                    diaryEntries.map((entry) => {
                        const moodConfig = getMoodConfig(entry.mood);
                        const MoodIcon = moodConfig.icon;

                        return (
                            <div key={entry.id} className="diary-entry-card">
                                <div className="entry-header">
                                    <div className="entry-date">
                                        <Calendar size={16} />
                                        <span>{formatDate(entry.date)}</span>
                                    </div>
                                    <div className="entry-actions">
                                        <button className="btn-icon" onClick={() => onEdit(entry.id!)} aria-label="Edit">
                                            <Edit2 size={16} />
                                        </button>
                                        <button className="btn-icon" onClick={() => handleDelete(entry.id!)} aria-label="Delete">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="entry-mood" style={{ color: moodConfig.color }}>
                                    <MoodIcon size={20} />
                                    <span>{moodConfig.label}</span>
                                </div>

                                <h3 className="entry-title">{entry.title}</h3>
                                <p className="entry-content">{entry.content}</p>

                                {entry.tags.length > 0 && (
                                    <div className="entry-tags">
                                        {entry.tags.map((tag, index) => (
                                            <span key={index} className="tag">{tag}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                title="Delete Entry"
                message="Are you sure you want to delete this diary entry? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="danger"
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />
        </div>
    );
};

export default Diary;
