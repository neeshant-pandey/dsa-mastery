function Dashboard({ stats }) {
    if (!stats) return null;

    const overallPct = stats.total_problems > 0
        ? Math.round((stats.solved_problems / stats.total_problems) * 100)
        : 0;

    return (
        <div>
            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="card stat-card">
                    <div className="stat-value">{stats.solved_problems}</div>
                    <div className="stat-label">Total Solved</div>
                    <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                        {stats.solved_learning} Learning • {stats.solved_practice} Practice
                    </div>
                </div>
                <div className="card stat-card">
                    <div className="stat-value">{stats.solved_learning}/{stats.learning_problems}</div>
                    <div className="stat-label">Learning Progress</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-value">{stats.solved_practice}/{stats.practice_problems}</div>
                    <div className="stat-label">Practice Progress</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-value">{overallPct}%</div>
                    <div className="stat-label">Overall Progress</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-value">{stats.confident_patterns}</div>
                    <div className="stat-label">Patterns Mastered</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-value">{stats.total_patterns}</div>
                    <div className="stat-label">Total Patterns</div>
                </div>
            </div>




        </div>
    );
}

export default Dashboard;
