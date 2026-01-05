import { useApi } from '../hooks/useApi';
import { fetchStats, fetchPatterns, fetchRecommendation, triggerSync } from '../services/api';
import Dashboard from '../components/Dashboard';
import PatternCard from '../components/PatternCard';
import RecommendPanel from '../components/RecommendPanel';
import { useState } from 'react';

function Home({ showPatterns = false }) {
    const { data: stats, loading: statsLoading, refetch: refetchStats } = useApi(fetchStats);
    const { data: patternsData, loading: patternsLoading, refetch: refetchPatterns } = useApi(fetchPatterns);
    const { data: recommend, loading: recommendLoading, refetch: refetchRecommend } = useApi(fetchRecommendation);
    const [syncing, setSyncing] = useState(false);

    const handleSync = async () => {
        setSyncing(true);
        try {
            await triggerSync();
            await Promise.all([refetchStats(), refetchPatterns(), refetchRecommend()]);
        } catch (err) {
            console.error('Sync failed:', err);
        } finally {
            setSyncing(false);
        }
    };

    if (statsLoading && !stats) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div>
            {/* Stats Overview */}
            {!showPatterns && stats && (
                <>
                    <div className="section-header">
                        <h1 className="section-title">Dashboard</h1>
                        <button
                            className="btn btn-primary"
                            onClick={handleSync}
                            disabled={syncing}
                        >
                            {syncing ? 'Syncing...' : '🔄 Sync LeetCode'}
                        </button>
                    </div>

                    <Dashboard stats={stats} />


                </>
            )}

            {/* Patterns Grid */}
            <div style={{ marginTop: showPatterns ? 0 : 'var(--space-2xl)' }}>
                <div className="section-header">
                    <h2 className="section-title">{showPatterns ? 'All Patterns' : 'Patterns'}</h2>
                </div>

                {patternsLoading && !patternsData ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                    </div>
                ) : patternsData?.categories ? (
                    patternsData.categories.map(category => (
                        <div key={category.id} className="category-section">
                            <h3 className="category-title">{category.name}</h3>
                            <div className="patterns-grid">
                                {category.patterns.map(pattern => (
                                    <PatternCard key={pattern.id} pattern={pattern} />
                                ))}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No patterns found. Run the seed script to import patterns.</p>
                        <code style={{ display: 'block', marginTop: '1rem' }}>npm run seed</code>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;
