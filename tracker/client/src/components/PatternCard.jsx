import { Link } from 'react-router-dom';

function PatternCard({ pattern }) {
    // Use API totals since many problems have null difficulty
    const totalSolved = pattern.solved_problems || 0;
    const totalProblems = pattern.total_problems || 0;

    const progressPct = totalProblems > 0 ? (totalSolved / totalProblems) * 100 : 0;

    return (
        <Link to={`/pattern/${pattern.pattern_number}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="card pattern-card">
                <span className="pattern-number">#{pattern.pattern_number}</span>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-xs)' }}>
                    <span className={`badge ${pattern.mastery_status === 'mastered' ? 'mastered' : pattern.mastery_status === 'in_progress' ? 'in-progress' : 'not-started'}`}>
                        {pattern.mastery_status === 'mastered' ? '✓ Mastered' :
                            pattern.mastery_status === 'in_progress' ? 'In Progress' : 'Not Started'}
                    </span>
                </div>

                <h3 className="pattern-name">{pattern.name}</h3>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${progressPct}%` }}
                    />
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 'var(--space-sm)',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)'
                }}>
                    <span>{totalSolved}/{totalProblems} solved</span>
                    <span>{Math.round(progressPct)}%</span>
                </div>

                <div className="pattern-stats">
                    <span className="pattern-stat easy">
                        E: {pattern.progress.easy.solved}/{pattern.progress.easy.total}
                    </span>
                    <span className="pattern-stat medium">
                        M: {pattern.progress.medium.solved}/{pattern.progress.medium.total}
                    </span>
                    <span className="pattern-stat hard">
                        H: {pattern.progress.hard.solved}/{pattern.progress.hard.total}
                    </span>
                </div>
            </div>
        </Link>
    );
}

export default PatternCard;
