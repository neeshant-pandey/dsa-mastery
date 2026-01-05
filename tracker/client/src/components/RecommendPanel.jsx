function RecommendPanel({ recommendation }) {
    if (!recommendation?.problem) return null;

    const { problem, reason, alternatives, your_progress } = recommendation;
    const difficulty = problem.difficulty || 'Unknown';

    return (
        <div className="recommend-panel">
            <div className="recommend-problem">
                <div className="recommend-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            #{problem.leetcode_id}
                        </span>
                        <span className={`badge ${difficulty.toLowerCase()}`}>
                            {difficulty}
                        </span>
                        {problem.is_from_md && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📚 Curated</span>
                        )}
                    </div>
                    <h3>{problem.title}</h3>
                    <div style={{ marginTop: 'var(--space-sm)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        Pattern: <span style={{ color: 'var(--accent-primary)' }}>
                            #{problem.pattern.pattern_number} {problem.pattern.name}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}> ({problem.pattern.category})</span>
                    </div>
                    <p className="recommend-reason">{reason}</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                    <a
                        href={problem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                    >
                        Solve on LeetCode →
                    </a>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                        {your_progress.pattern_solved}/{your_progress.pattern_total} in pattern
                    </div>
                </div>
            </div>

            {alternatives?.length > 0 && (
                <div style={{ marginTop: 'var(--space-lg)', paddingTop: 'var(--space-lg)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 'var(--space-sm)' }}>
                        Alternatives:
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                        {alternatives.map(alt => {
                            const altDiff = alt.difficulty || 'Unknown';
                            return (
                                <a
                                    key={alt.leetcode_id}
                                    href={alt.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-xs)',
                                        padding: 'var(--space-xs) var(--space-sm)',
                                        background: 'rgba(255,255,255,0.05)',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '0.875rem',
                                        color: 'var(--text-secondary)',
                                        textDecoration: 'none'
                                    }}
                                >
                                    <span>{alt.leetcode_id}.</span>
                                    <span>{alt.title}</span>
                                    <span className={`badge ${altDiff.toLowerCase()}`} style={{ fontSize: '0.625rem' }}>
                                        {altDiff}
                                    </span>
                                </a>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default RecommendPanel;
