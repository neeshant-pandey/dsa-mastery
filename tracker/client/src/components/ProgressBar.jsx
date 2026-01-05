function ProgressBar({ value, total, showLabel = true, color = 'default' }) {
    const pct = total > 0 ? (value / total) * 100 : 0;

    return (
        <div>
            <div className="progress-bar">
                <div
                    className={`progress-fill ${color}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
            {showLabel && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    marginTop: 'var(--space-xs)'
                }}>
                    <span>{value}/{total}</span>
                    <span>{Math.round(pct)}%</span>
                </div>
            )}
        </div>
    );
}

export default ProgressBar;
