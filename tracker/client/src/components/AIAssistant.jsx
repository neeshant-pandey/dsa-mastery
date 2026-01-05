import { useState, useEffect } from 'react';
import { requestAI, pollAI } from '../services/api';

function AIAssistant({ slug, problemTitle, onClose }) {
    const [activeTab, setActiveTab] = useState('hint'); // 'hint' | 'critique'
    const [userCode, setUserCode] = useState('');
    const [status, setStatus] = useState('idle'); // 'idle' | 'requesting' | 'polling' | 'completed' | 'error'
    const [response, setResponse] = useState(null);
    const [requestId, setRequestId] = useState(null);

    // reset state when slug changes
    useEffect(() => {
        setStatus('idle');
        setResponse(null);
        setRequestId(null);
    }, [slug]);

    // Polling logic
    useEffect(() => {
        let pollInterval;
        if (status === 'polling' && requestId) {
            pollInterval = setInterval(async () => {
                try {
                    const data = await pollAI(requestId);
                    if (data.status === 'completed') {
                        setResponse(data.content);
                        setStatus('completed');
                        clearInterval(pollInterval);
                    }
                } catch (err) {
                    console.error('Poll failed:', err);
                    setStatus('error');
                    clearInterval(pollInterval);
                }
            }, 2000);
        }
        return () => clearInterval(pollInterval);
    }, [status, requestId]);

    const handleSubmit = async () => {
        setStatus('requesting');
        setResponse(null);
        try {
            const data = await requestAI({
                slug,
                userCode: activeTab === 'critique' ? userCode : '',
                type: activeTab
            });
            setRequestId(data.requestId);
            setStatus('polling');
        } catch (err) {
            console.error('Request failed:', err);
            setStatus('error');
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, right: 0, bottom: 0, left: 0,
            zIndex: 1000,
            display: 'flex',
            justifyContent: 'flex-end',
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(4px)',
        }} onClick={onClose}>
            <div
                onClick={e => e.stopPropagation()}
                style={{
                    width: 'min(480px, 100vw)',
                    height: '100%',
                    background: 'rgba(30, 30, 30, 0.95)',
                    backdropFilter: 'blur(16px)',
                    borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '-8px 0 32px rgba(0,0,0,0.5)',
                    display: 'flex',
                    flexDirection: 'column',
                    animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
            >
                {/* Header */}
                <div style={{
                    padding: 'var(--space-lg)',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'rgba(255,255,255,0.02)'
                }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.02em' }}>
                            AI Assistant
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            {problemTitle}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'rgba(255,255,255,0.1)',
                            border: 'none',
                            borderRadius: '50%',
                            width: '32px',
                            height: '32px',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s'
                        }}
                    >✕</button>
                </div>

                {/* Tabs */}
                <div style={{ padding: 'var(--space-md) var(--space-lg)', display: 'flex', gap: 'var(--space-md)' }}>
                    {['hint', 'critique'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                flex: 1,
                                padding: '0.75rem',
                                background: activeTab === tab ? 'var(--accent-gradient)' : 'rgba(255,255,255,0.05)',
                                color: activeTab === tab ? '#000' : 'var(--text-secondary)',
                                border: 'none',
                                borderRadius: 'var(--radius-md)',
                                cursor: 'pointer',
                                fontWeight: '600',
                                textTransform: 'capitalize',
                                fontSize: '0.9rem',
                                transition: 'all 0.2s',
                                boxShadow: activeTab === tab ? '0 4px 12px rgba(255, 161, 22, 0.3)' : 'none'
                            }}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div style={{ flex: 1, padding: '0 var(--space-lg) var(--space-lg)', overflowY: 'auto' }}>
                    {activeTab === 'critique' && status === 'idle' && (
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                Paste your solution code:
                            </label>
                            <textarea
                                value={userCode}
                                onChange={(e) => setUserCode(e.target.value)}
                                placeholder="class Solution { ... }"
                                style={{
                                    width: '100%',
                                    height: '240px',
                                    padding: 'var(--space-md)',
                                    background: '#1a1a1a',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: 'var(--radius-md)',
                                    fontFamily: 'monospace',
                                    fontSize: '0.9rem',
                                    color: 'var(--text-primary)',
                                    resize: 'vertical',
                                    outline: 'none',
                                    transition: 'border-color 0.2s'
                                }}
                            />
                        </div>
                    )}

                    {status === 'idle' && (
                        <button
                            onClick={handleSubmit}
                            className="btn"
                            style={{
                                width: '100%',
                                padding: '1rem',
                                background: 'var(--accent-gradient)',
                                color: '#000',
                                fontWeight: '700',
                                fontSize: '1rem',
                                borderRadius: 'var(--radius-md)',
                                border: 'none',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(255, 161, 22, 0.2)'
                            }}
                        >
                            {activeTab === 'critique' ? '⚡ Analyze Code' : '💡 Get Hint'}
                        </button>
                    )}

                    {status === 'requesting' && (
                        <div style={{ textAlign: 'center', padding: 'var(--space-2xl)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
                            <div className="spinner" style={{ margin: '0 auto' }}></div>
                            <p style={{ marginTop: 'var(--space-md)', color: 'var(--text-secondary)', fontWeight: '500' }}>Preparing Prompt...</p>
                        </div>
                    )}

                    {status === 'polling' && (
                        <div style={{ textAlign: 'center', padding: 'var(--space-2xl)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
                            <div className="spinner" style={{ margin: '0 auto', borderColor: 'rgba(255,255,255,0.1)', borderTopColor: 'var(--accent-primary)' }}></div>
                            <h4 style={{ marginTop: 'var(--space-lg)', marginBottom: '0.5rem' }}>Consulting AI...</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>This usually takes a few seconds.</p>

                            <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-sm)', background: 'rgba(0,0,0,0.3)', borderRadius: 'var(--radius-sm)', display: 'inline-block' }}>
                                <code style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {requestId?.split('-')[0]}...</code>
                            </div>
                        </div>
                    )}

                    {status === 'completed' && response && (
                        <div style={{ animation: 'slideInRight 0.3s ease-out' }}>
                            <div className="markdown-body" style={{
                                fontSize: '0.95rem',
                                lineHeight: '1.7',
                                color: 'var(--text-secondary)',
                                background: 'rgba(255,255,255,0.03)',
                                padding: 'var(--space-md)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid rgba(255,255,255,0.05)'
                            }}>
                                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 }}>{response}</pre>
                            </div>
                            <button
                                onClick={() => setStatus('idle')}
                                className="btn btn-secondary"
                                style={{ marginTop: 'var(--space-lg)', width: '100%', padding: '0.75rem', fontWeight: '600' }}
                            >
                                Ask Another Question
                            </button>
                        </div>
                    )}

                    {status === 'error' && (
                        <div style={{ padding: 'var(--space-lg)', background: 'rgba(239, 71, 67, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 71, 67, 0.2)', textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', marginBottom: 'var(--space-sm)' }}>⚠️</div>
                            <h4 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Connection Failed</h4>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                                Is your external AI tool watching the <code>ai_pipe/requests</code> folder?
                            </p>
                            <button onClick={() => setStatus('idle')} className="btn btn-secondary" style={{ width: '100%' }}>Try Again</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AIAssistant;
