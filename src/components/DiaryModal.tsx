import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { type DiaryEntry } from '../db/database';
import './DiaryModal.css';

interface DiaryModalProps {
    isOpen: boolean;
    onClose: () => void;
    entry?: DiaryEntry;
}

const DiaryModal: React.FC<DiaryModalProps> = ({ isOpen, onClose, entry }) => {
    const { addDiaryEntry, updateDiaryEntry } = useApp();

    const [title, setTitle] = useState(entry?.title || '');
    const [content, setContent] = useState(entry?.content || '');
    const [mood, setMood] = useState<DiaryEntry['mood']>(entry?.mood || 'okay');
    const [date, setDate] = useState(
        entry?.date ? new Date(entry.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    );

    const moods = [
        { value: 'great', label: 'Great', emoji: '😊', color: '#10b981' },
        { value: 'good', label: 'Good', emoji: '🙂', color: '#3b82f6' },
        { value: 'okay', label: 'Okay', emoji: '😐', color: '#f59e0b' },
        { value: 'bad', label: 'Bad', emoji: '😔', color: '#ef4444' },
        { value: 'terrible', label: 'Terrible', emoji: '😢', color: '#991b1b' },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) return;

        const entryData = {
            title: title.trim(),
            content: content.trim(),
            mood,
            date: new Date(date),
            tags: [],
        };

        try {
            if (entry?.id) {
                await updateDiaryEntry(entry.id, entryData);
            } else {
                await addDiaryEntry(entryData);
            }
            resetForm();
            onClose();
        } catch (error) {
            console.error('Failed to save diary entry:', error);
            alert(error instanceof Error ? error.message : 'Failed to save diary entry');
        }
    };

    const resetForm = () => {
        setTitle('');
        setContent('');
        setMood('okay');
        setDate(new Date().toISOString().split('T')[0]);
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-backdrop" onClick={onClose} />
            <div className="modal-container diary-modal">
                <div className="modal-header">
                    <h2>{entry ? 'Edit Diary Entry' : 'New Diary Entry'}</h2>
                    <button className="modal-close" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="title">Title *</label>
                            <input
                                id="title"
                                type="text"
                                className="input"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g., A wonderful day"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="date">Date</label>
                            <input
                                id="date"
                                type="date"
                                className="input"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>How are you feeling?</label>
                        <div className="mood-buttons">
                            {moods.map((m) => (
                                <button
                                    key={m.value}
                                    type="button"
                                    className={`mood-btn ${mood === m.value ? 'active' : ''}`}
                                    onClick={() => setMood(m.value as DiaryEntry['mood'])}
                                    style={{ '--mood-color': m.color } as React.CSSProperties}
                                >
                                    <span className="mood-emoji">{m.emoji}</span>
                                    <span className="mood-label">{m.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="content">What's on your mind? *</label>
                        <textarea
                            id="content"
                            className="textarea"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Write your thoughts, feelings, and experiences..."
                            rows={8}
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {entry ? 'Update Entry' : 'Save Entry'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default DiaryModal;
