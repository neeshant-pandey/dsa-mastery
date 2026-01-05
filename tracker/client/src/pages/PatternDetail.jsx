import { useParams, Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { fetchPattern, updateConfidence, markSolved } from '../services/api';
import ProblemList from '../components/ProblemList';
import AIAssistant from '../components/AIAssistant';
import { useState } from 'react';

function PatternDetail() {
    const { id } = useParams();
    const { data, loading, error, refetch } = useApi(() => fetchPattern(id), [id]);
    const [updating, setUpdating] = useState(false);
    const [activeTab, setActiveTab] = useState('learning');
    const [aiTarget, setAiTarget] = useState(null);

    const handleConfidenceToggle = async () => {
        if (!data?.pattern) return;
        setUpdating(true);
        try {
            await updateConfidence(data.pattern.id, !data.pattern.is_confident);
            await refetch();
        } catch (err) {
            console.error('Failed to update confidence:', err);
        } finally {
            setUpdating(false);
        }
    };

    const handleMarkSolved = async (problemId) => {
        try {
            await markSolved(problemId);
            await refetch();
        } catch (err) {
            console.error('Failed to mark solved:', err);
        }
    };

    if (loading && !data) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="empty-state">
                <p>Pattern not found</p>
                <Link to="/" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    const { pattern, problems } = data;
    const solvedCount = problems.filter(p => p.is_solved).length;





    // Filter problems by type
    const learningProblems = problems.filter(p => !p.problem_type || p.problem_type === 'learning');
    const practiceProblems = problems.filter(p => p.problem_type === 'practice');

    const activeProblems = activeTab === 'learning' ? learningProblems : practiceProblems;
    const activeSolvedCount = activeProblems.filter(p => p.is_solved).length;

    // Group by difficulty for active tab
    const byDifficulty = {
        Easy: activeProblems.filter(p => p.difficulty === 'Easy'),
        Medium: activeProblems.filter(p => p.difficulty === 'Medium'),
        Hard: activeProblems.filter(p => p.difficulty === 'Hard'),
        Unknown: activeProblems.filter(p => !p.difficulty)
    };

    return (
        <div>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: 'var(--space-lg)', color: 'var(--text-secondary)' }}>
                ← Back to Dashboard
            </Link>

            <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-lg)' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                Pattern #{pattern.pattern_number}
                            </span>
                            <span className={`badge ${pattern.is_confident ? 'mastered' : 'in-progress'}`}>
                                {pattern.is_confident ? '✓ Confident' : 'In Progress'}
                            </span>
                        </div>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: 'var(--space-sm)' }}>
                            {pattern.name}
                        </h1>
                        <p style={{ color: 'var(--accent-primary)' }}>
                            {pattern.category_name}
                        </p>
                        {pattern.leetcode_tags?.length > 0 && (
                            <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                {pattern.leetcode_tags.map(tag => (
                                    <span key={tag} style={{
                                        background: 'var(--bg-tertiary)',
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '0.75rem',
                                        color: 'var(--text-secondary)'
                                    }}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--accent-primary)' }}>
                            {solvedCount}/{problems.length}
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--space-md)' }}>
                            total problems solved
                        </div>
                        <button
                            className={`btn ${pattern.is_confident ? 'btn-secondary' : 'btn-primary'}`}
                            onClick={handleConfidenceToggle}
                            disabled={updating}
                        >
                            {pattern.is_confident ? 'Remove Confidence' : '✓ Mark Confident'}
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ marginTop: 'var(--space-xl)', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 'var(--space-lg)' }}>
                    <button
                        onClick={() => setActiveTab('learning')}
                        style={{
                            padding: 'var(--space-md) 0',
                            background: 'none',
                            border: 'none',
                            color: activeTab === 'learning' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                            borderBottom: activeTab === 'learning' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                            cursor: 'pointer',
                            fontWeight: activeTab === 'learning' ? '600' : '400',
                            fontSize: '1rem'
                        }}
                    >
                        Learning ({learningProblems.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('practice')}
                        style={{
                            padding: 'var(--space-md) 0',
                            background: 'none',
                            border: 'none',
                            color: activeTab === 'practice' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                            borderBottom: activeTab === 'practice' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                            cursor: 'pointer',
                            fontWeight: activeTab === 'practice' ? '600' : '400',
                            fontSize: '1rem'
                        }}
                    >
                        Practice ({practiceProblems.length})
                    </button>
                </div>

                {/* Learning Focus Banner */}
                <div style={{
                    marginTop: 'var(--space-lg)',
                    padding: 'var(--space-md)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    gap: 'var(--space-md)',
                    alignItems: 'flex-start'
                }}>
                    <span style={{ fontSize: '1.25rem' }}>💡</span>
                    <div>
                        <h3 style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>
                            Curated Learning Path
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                            These problems are carefully ordered to build your intuition step-by-step.
                            Start from the first problem and work your way down to master the pattern naturally.
                        </p>
                    </div>
                </div>

                {/* Progress bars for active tab */}
                <div style={{ marginTop: 'var(--space-lg)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        <span>{activeTab === 'learning' ? 'Learning Progress' : 'Practice Progress'}</span>
                        <span>{activeSolvedCount}/{activeProblems.length} Solved</span>
                    </div>
                    <div style={{ marginBottom: 'var(--space-md)' }}>
                        <div className="progress-bar" style={{ height: '12px' }}>
                            <div
                                className="progress-fill"
                                style={{ width: `${activeProblems.length > 0 ? (activeSolvedCount / activeProblems.length) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-lg)', fontSize: '0.875rem' }}>
                        {['Easy', 'Medium', 'Hard'].map(diff => {
                            const probs = byDifficulty[diff];
                            const solved = probs.filter(p => p.is_solved).length;
                            const color = diff === 'Easy' ? 'var(--easy)' : diff === 'Medium' ? 'var(--medium)' : 'var(--hard)';
                            return (
                                <div key={diff} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: color }} />
                                    <span style={{ color }}>{diff}:</span>
                                    <span>{solved}/{probs.length}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Problems List */}
            <div className="card" style={{ padding: 0 }}>
                <ProblemList
                    problems={activeProblems}
                    onMarkSolved={handleMarkSolved}
                    onAIRequest={(p) => setAiTarget({ slug: p.slug, title: p.title })}
                />
            </div>

            {aiTarget && (
                <AIAssistant
                    slug={aiTarget.slug}
                    problemTitle={aiTarget.title}
                    onClose={() => setAiTarget(null)}
                />
            )}
        </div>
    );
}

export default PatternDetail;
