import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader, CheckCircle, XCircle, Keyboard, Sparkles, Crown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseIntelligentCommand } from '../utils/nlpParser';
import { premiumManager } from '../utils/premiumManager';
import './VoiceCommand.css';

interface VoiceCommandProps {
    isOpen: boolean;
    onClose: () => void;
    onShowPremium?: () => void;
}

interface ParsedCommand {
    type: 'task' | 'expense' | 'income' | 'diary' | 'budget' | 'plan' | 'unknown';
    data: any;
    confidence: number;
    entities?: any;
}

const VoiceCommand: React.FC<VoiceCommandProps> = ({ isOpen, onClose, onShowPremium }) => {
    const { addTask, addTransaction, addDiaryEntry, addBudget, addPlan, categories } = useApp();
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [manualInput, setManualInput] = useState('');
    const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
    const [status, setStatus] = useState<'idle' | 'listening' | 'processing' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [remainingCommands, setRemainingCommands] = useState(premiumManager.getRemainingVoiceCommands());
    const isPremium = premiumManager.isPremium();
    const recognitionRef = useRef<any>(null);

    const transcriptRef = useRef('');

    useEffect(() => {
        // Initialize Speech Recognition
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                setIsListening(true);
                setStatus('listening');
                setMessage('Listening...');
                transcriptRef.current = '';
            };

            recognition.onresult = (event: any) => {
                const current = event.resultIndex;
                const transcriptText = event.results[current][0].transcript;
                transcriptRef.current = transcriptText;
                setTranscript(transcriptText);
            };

            recognition.onend = () => {
                setIsListening(false);
                const finalTranscript = transcriptRef.current;
                if (finalTranscript && finalTranscript.trim()) {
                    processCommand(finalTranscript);
                } else if (status === 'listening') {
                    setStatus('idle');
                    setMessage('No speech detected. Try typing instead!');
                    setInputMode('text');
                }
            };

            recognition.onerror = (event: any) => {
                setIsListening(false);
                if (event.error === 'no-speech') {
                    setStatus('idle');
                    setMessage('No speech detected. Try typing instead!');
                    setInputMode('text');
                } else if (event.error === 'not-allowed') {
                    setStatus('error');
                    setMessage('Microphone access denied. Please enable microphone permissions.');
                } else {
                    setStatus('error');
                    setMessage(`Error: ${event.error}. Try typing instead!`);
                    setInputMode('text');
                }
            };

            recognitionRef.current = recognition;
        } else {
            setStatus('error');
            setMessage('Speech recognition not supported. Use text mode instead.');
            setInputMode('text');
        }

        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch (e) {
                    // Ignore errors on cleanup
                }
            }
        };
    }, []); // Empty dependency array - only initialize once

    const startListening = () => {
        setTranscript('');
        transcriptRef.current = '';
        setMessage('Starting...');

        if (recognitionRef.current) {
            try {
                // Set listening state BEFORE starting recognition
                setIsListening(true);
                setStatus('listening');
                setMessage('Listening...');
                recognitionRef.current.start();
            } catch (e: any) {
                setIsListening(false);
                setStatus('error');
                setMessage('Failed to start voice recognition. Try text mode instead.');
                setInputMode('text');
                console.error('Speech recognition error:', e);
            }
        } else {
            setStatus('error');
            setMessage('Voice recognition not available. Use text mode instead.');
            setInputMode('text');
        }
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) {
                // Ignore errors
            }
        }
    };

    const parseCommand = (text: string): ParsedCommand => {
        // Use the intelligent NLP parser
        return parseIntelligentCommand(text, categories);
    };

    const processCommand = async (text: string) => {
        // Check if user can use voice commands
        if (!premiumManager.canUseVoiceCommand()) {
            setStatus('error');
            setMessage('⚠️ Daily limit reached! Upgrade to Premium for unlimited voice commands.');
            if (onShowPremium) {
                setTimeout(() => {
                    onShowPremium();
                }, 2000);
            }
            return;
        }

        setStatus('processing');
        setMessage('Processing command...');

        const parsed = parseCommand(text);

        if (parsed.type === 'unknown' || parsed.confidence < 0.5) {
            setStatus('error');
            setMessage('Could not understand the command. Please try again.');
            return;
        }

        try {
            switch (parsed.type) {
                case 'task':
                    await addTask(parsed.data);
                    setStatus('success');
                    setMessage('✅ Task created successfully!');
                    break;

                case 'expense':
                    await addTransaction(parsed.data);
                    setStatus('success');
                    const expenseCategory = parsed.entities?.category ? ` (${parsed.entities.category})` : '';
                    setMessage(`✅ Expense of ₹${parsed.data.amount}${expenseCategory} recorded!`);
                    break;

                case 'income':
                    await addTransaction(parsed.data);
                    setStatus('success');
                    const incomeCategory = parsed.entities?.category ? ` (${parsed.entities.category})` : '';
                    setMessage(`✅ Income of ₹${parsed.data.amount}${incomeCategory} recorded!`);
                    break;

                case 'diary':
                    await addDiaryEntry(parsed.data);
                    setStatus('success');
                    const moodEmoji = parsed.entities?.mood === 'great' ? '😊' : parsed.entities?.mood === 'good' ? '🙂' : parsed.entities?.mood === 'bad' ? '😔' : parsed.entities?.mood === 'terrible' ? '😢' : '😐';
                    setMessage(`✅ Diary entry saved! ${moodEmoji}`);
                    break;

                case 'budget':
                    await addBudget(parsed.data);
                    setStatus('success');
                    setMessage(`✅ Budget of ₹${parsed.data.amount} set!`);
                    break;

                case 'plan':
                    await addPlan(parsed.data);
                    setStatus('success');
                    setMessage('✅ Plan created successfully!');
                    break;
            }

            // Increment usage counter and update state
            premiumManager.incrementVoiceCommandUsage();
            setRemainingCommands(premiumManager.getRemainingVoiceCommands());

            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (error) {
            setStatus('error');
            setMessage('Failed to execute command. Please try again.');
        }
    };

    if (!isOpen) return null;

    const handleManualSubmit = () => {
        if (manualInput.trim()) {
            processCommand(manualInput);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleManualSubmit();
        }
    };

    return (
        <>
            <div className="voice-backdrop" onClick={onClose} />
            <div className="voice-modal">
                <div className="voice-header">
                    <h2><Sparkles size={20} style={{ display: 'inline', marginRight: '8px', color: '#fbbf24' }} />AI Quick Add</h2>
                    <button className="voice-close" onClick={onClose}>×</button>
                </div>

                <div className="voice-content">
                    {/* Mode Toggle */}
                    <div className="mode-toggle">
                        <button
                            className={`mode-btn ${inputMode === 'voice' ? 'active' : ''}`}
                            onClick={() => setInputMode('voice')}
                        >
                            <Mic size={18} />
                            Voice
                        </button>
                        <button
                            className={`mode-btn ${inputMode === 'text' ? 'active' : ''}`}
                            onClick={() => setInputMode('text')}
                        >
                            <Keyboard size={18} />
                            Text
                        </button>
                    </div>

                    {/* Usage Indicator */}
                    {!isPremium && remainingCommands >= 0 && (
                        <div className="usage-indicator">
                            <div className="usage-bar">
                                <div
                                    className="usage-fill"
                                    style={{ width: `${(remainingCommands / 10) * 100}%` }}
                                />
                            </div>
                            <p className="usage-text">
                                {remainingCommands} of 10 voice commands remaining today
                                {remainingCommands === 0 && (
                                    <button
                                        className="upgrade-link"
                                        onClick={onShowPremium}
                                    >
                                        <Crown size={14} /> Upgrade to Premium
                                    </button>
                                )}
                            </p>
                        </div>
                    )}

                    {isPremium && (
                        <div className="premium-badge-inline">
                            <Crown size={16} />
                            <span>Premium - Unlimited Commands</span>
                        </div>
                    )}

                    {inputMode === 'voice' ? (
                        <>
                            <div className={`voice-visualizer ${isListening ? 'active' : ''}`}>
                                {status === 'listening' && <Mic size={48} className="pulse" />}
                                {status === 'processing' && <Loader size={48} className="spin" />}
                                {status === 'success' && <CheckCircle size={48} />}
                                {status === 'error' && <XCircle size={48} />}
                                {status === 'idle' && <Mic size={48} />}
                            </div>

                            <p className="voice-status">{message || 'Click the button to start'}</p>

                            {transcript && (
                                <div className="voice-transcript">
                                    <strong>You said:</strong>
                                    <p>"{transcript}"</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="text-input-container">
                                <textarea
                                    className="text-input"
                                    value={manualInput}
                                    onChange={(e) => setManualInput(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Just type naturally!&#10;&#10;Examples:&#10;• I need to finish the report by tomorrow&#10;• Spent 500 on lunch today&#10;• Got 50000 salary&#10;• Feeling great today, had an amazing meeting&#10;• Set 10000 budget for food&#10;• Planning a trip to Goa next month"
                                    rows={6}
                                />
                            </div>

                            {status === 'processing' && (
                                <div className="processing-indicator">
                                    <Loader size={24} className="spin" />
                                    <span>Processing...</span>
                                </div>
                            )}

                            {status === 'success' && (
                                <div className="success-indicator">
                                    <CheckCircle size={24} />
                                    <span>{message}</span>
                                </div>
                            )}

                            {status === 'error' && (
                                <div className="error-indicator">
                                    <XCircle size={24} />
                                    <span>{message}</span>
                                </div>
                            )}
                        </>
                    )}

                    <div className="voice-examples">
                        <h4>✨ Just speak naturally! Examples:</h4>
                        <ul>
                            <li>📋 Tasks - "I need to finish the report by tomorrow" or "Remind me to call mom"</li>
                            <li>💰 Expenses - "Spent 500 on lunch" or "Paid 2000 for groceries"</li>
                            <li>💵 Income - "Got 50000 salary today" or "Received 5000 from freelance project"</li>
                            <li>📔 Diary - "Feeling great today, had an amazing meeting" or "Today was difficult"</li>
                            <li>📊 Budget - "Set 10000 budget for food" or "Limit 5000 for entertainment"</li>
                            <li>🎯 Plans - "Planning a trip to Goa next month" or "Start gym from Monday"</li>
                        </ul>
                    </div>
                </div>

                <div className="voice-actions">
                    {inputMode === 'voice' ? (
                        <>
                            {!isListening && status !== 'processing' && (
                                <button className="btn btn-primary btn-lg" onClick={startListening}>
                                    <Mic size={20} />
                                    Start Listening
                                </button>
                            )}
                            {isListening && (
                                <button className="btn btn-danger btn-lg" onClick={stopListening}>
                                    <MicOff size={20} />
                                    Stop
                                </button>
                            )}
                        </>
                    ) : (
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleManualSubmit}
                            disabled={!manualInput.trim() || status === 'processing'}
                        >
                            <Keyboard size={20} />
                            Submit Command
                        </button>
                    )}
                </div>
            </div>
        </>
    );
};

export default VoiceCommand;
