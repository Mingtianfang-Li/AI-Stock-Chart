import React from 'react';
import { Activity, RefreshCw } from 'lucide-react';

interface SidebarProps {
    indicators: any[];
    onRefresh: () => void;
    loading: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ indicators, onRefresh, loading }) => {
    return (
        <div className="sidebar">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2>AI Analysis</h2>
                <Activity size={20} color="#2962ff" />
            </div>

            <button className="btn-refresh" onClick={onRefresh} disabled={loading}>
                <RefreshCw size={16} className={loading ? 'spin' : ''} />
                {loading ? 'Analyzing...' : 'Refresh Analysis'}
            </button>

            <div className="indicators-list">
                {indicators.length === 0 && !loading && (
                    <p style={{ color: '#666' }}>No indicators selected yet.</p>
                )}

                {indicators.map((ind) => (
                    <div key={ind.id} className="indicator-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1rem' }}>{ind.name}</span>
                            <span className="score" style={{ color: '#2962ff', fontWeight: 'bold' }}>{Math.round(ind.score)}/100</span>
                        </div>

                        <div style={{ marginBottom: '0.5rem' }}>
                            <span className={`tag ${ind.signal.includes('Buy') || ind.signal === 'Bullish' ? 'buy' : ind.signal.includes('Sell') || ind.signal === 'Bearish' ? 'sell' : 'neutral'}`}>
                                {ind.signal}
                            </span>
                        </div>

                        <p className="rationale">
                            {ind.rationale}
                        </p>
                    </div>
                ))}
            </div>

            <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
};
