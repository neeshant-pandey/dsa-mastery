function ProblemList({ problems, onMarkSolved, onAIRequest }) {
    if (!problems || problems.length === 0) {
        return <div className="empty-state">No problems found</div>;
    }

    return (
        <div>
            {problems.map(problem => (
                <div key={problem.id} className="problem-item">
                    <div className={`problem-status ${problem.is_solved ? 'solved' : 'unsolved'}`}>
                        {problem.is_solved ? '✓' : '○'}
                    </div>

                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                {problem.leetcode_id}.
                            </span>
                            <a
                                href={problem.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ fontWeight: '500' }}
                            >
                                {problem.title}
                            </a>
                            {problem.is_from_md && (
                                <span title="Curated problem" style={{ fontSize: '0.875rem' }}>📚</span>
                            )}
                        </div>
                        {problem.notes && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-xs)' }}>
                                {problem.notes}
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                        {problem.time_taken_minutes && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                ⏱ {problem.time_taken_minutes}m
                            </span>
                        )}
                        {onAIRequest && (
                            <button
                                className="btn btn-secondary"
                                onClick={(e) => {
                                    e.preventDefault();
                                    onAIRequest(problem);
                                }}
                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                title="Use AI Assistant"
                            >
                                ✨ AI
                            </button>
                        )}
                        {!problem.is_solved && onMarkSolved && (
                            <button
                                className="btn btn-secondary"
                                onClick={(e) => {
                                    e.preventDefault();
                                    onMarkSolved(problem.leetcode_id);
                                }}
                                style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
                            >
                                Mark Solved
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ProblemList;
