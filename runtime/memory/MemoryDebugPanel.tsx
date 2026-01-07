/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Memory Debug Panel
 * Dev-only panel for monitoring Object URL usage and memory patterns
 * 
 * Usage: Import and render <MemoryDebugPanel /> in your root component
 * Only renders in development mode
 */

import React, { useState, useEffect, useCallback } from 'react';
import { ObjectURLManager } from '../../utils/ObjectURLManager';

interface MemoryStats {
    count: number;
    byOwner: Record<string, number>;
    urls: { url: string; age: number; source: string; refCount: number; ownerKey: string }[];
    recentEvents: { type: string; url: string; ownerKey: string; timestamp: number }[];
}

export const MemoryDebugPanel: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [stats, setStats] = useState<MemoryStats | null>(null);
    const [autoRefresh, setAutoRefresh] = useState(true);

    const refreshStats = useCallback(() => {
        setStats(ObjectURLManager.getStats());
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        refreshStats();

        if (autoRefresh) {
            const interval = setInterval(refreshStats, 2000);
            return () => clearInterval(interval);
        }
    }, [isOpen, autoRefresh, refreshStats]);

    // Only render in development
    if (import.meta.env?.PROD) {
        return null;
    }

    const formatAge = (ms: number) => {
        if (ms < 1000) return `${ms}ms`;
        if (ms < 60000) return `${Math.round(ms / 1000)}s`;
        return `${Math.round(ms / 60000)}m`;
    };

    const formatTime = (ts: number) => {
        return new Date(ts).toLocaleTimeString();
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    position: 'fixed',
                    bottom: '10px',
                    left: '10px',
                    zIndex: 9999,
                    padding: '8px 12px',
                    background: stats && stats.count > 30 ? '#dc2626' : '#1e293b',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                }}
            >
                🧠 Memory ({stats?.count ?? '?'} URLs)
            </button>
        );
    }

    return (
        <div
            style={{
                position: 'fixed',
                bottom: '10px',
                left: '10px',
                width: '400px',
                maxHeight: '500px',
                zIndex: 9999,
                background: '#1e293b',
                color: '#e2e8f0',
                borderRadius: '12px',
                fontSize: '12px',
                fontFamily: 'monospace',
                boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                overflow: 'hidden',
            }}
        >
            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderBottom: '1px solid #334155',
                    background: '#0f172a',
                }}
            >
                <span style={{ fontWeight: 'bold' }}>🧠 Memory Debug</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={autoRefresh}
                            onChange={(e) => setAutoRefresh(e.target.checked)}
                        />
                        Auto
                    </label>
                    <button
                        onClick={refreshStats}
                        style={{
                            padding: '4px 8px',
                            background: '#3b82f6',
                            border: 'none',
                            borderRadius: '4px',
                            color: '#fff',
                            cursor: 'pointer',
                        }}
                    >
                        Refresh
                    </button>
                    <button
                        onClick={() => setIsOpen(false)}
                        style={{
                            padding: '4px 8px',
                            background: '#475569',
                            border: 'none',
                            borderRadius: '4px',
                            color: '#fff',
                            cursor: 'pointer',
                        }}
                    >
                        ✕
                    </button>
                </div>
            </div>

            {/* Content */}
            <div style={{ padding: '12px 16px', maxHeight: '400px', overflowY: 'auto' }}>
                {stats && (
                    <>
                        {/* Summary */}
                        <div style={{ marginBottom: '16px' }}>
                            <h4 style={{ margin: '0 0 8px 0', color: '#94a3b8' }}>Object URLs</h4>
                            <div
                                style={{
                                    background: stats.count > 30 ? '#7f1d1d' : '#334155',
                                    padding: '8px 12px',
                                    borderRadius: '6px',
                                    fontSize: '18px',
                                    fontWeight: 'bold',
                                }}
                            >
                                {stats.count} active URLs
                                {stats.count > 30 && <span style={{ marginLeft: '8px' }}>⚠️</span>}
                            </div>
                        </div>

                        {/* By Owner */}
                        <div style={{ marginBottom: '16px' }}>
                            <h4 style={{ margin: '0 0 8px 0', color: '#94a3b8' }}>By Owner</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {Object.entries(stats.byOwner).map(([owner, count]) => (
                                    <div
                                        key={owner}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            padding: '4px 8px',
                                            background: '#475569',
                                            borderRadius: '4px',
                                        }}
                                    >
                                        <span>{owner}</span>
                                        <span style={{ color: count > 10 ? '#f87171' : '#4ade80' }}>{count}</span>
                                    </div>
                                ))}
                                {Object.keys(stats.byOwner).length === 0 && (
                                    <span style={{ color: '#94a3b8' }}>No active URLs</span>
                                )}
                            </div>
                        </div>

                        {/* Recent Events */}
                        <div style={{ marginBottom: '16px' }}>
                            <h4 style={{ margin: '0 0 8px 0', color: '#94a3b8' }}>Recent Events (last 10)</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {stats.recentEvents.slice(0, 10).map((event, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            display: 'flex',
                                            gap: '8px',
                                            alignItems: 'center',
                                            padding: '4px 8px',
                                            background: '#334155',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                        }}
                                    >
                                        <span
                                            style={{
                                                background: event.type === 'create' ? '#16a34a' : '#dc2626',
                                                padding: '2px 6px',
                                                borderRadius: '4px',
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            {event.type === 'create' ? '+' : '-'}
                                        </span>
                                        <span style={{ flex: 1, color: '#94a3b8' }}>{event.ownerKey}</span>
                                        <span style={{ color: '#64748b' }}>{formatTime(event.timestamp)}</span>
                                    </div>
                                ))}
                                {stats.recentEvents.length === 0 && (
                                    <span style={{ color: '#94a3b8' }}>No recent events</span>
                                )}
                            </div>
                        </div>

                        {/* Active URLs (collapsed by default) */}
                        <details>
                            <summary style={{ cursor: 'pointer', color: '#94a3b8', marginBottom: '8px' }}>
                                Active URLs ({stats.urls.length})
                            </summary>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {stats.urls.slice(0, 20).map((url, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            padding: '6px 8px',
                                            background: '#334155',
                                            borderRadius: '4px',
                                            fontSize: '10px',
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: '#94a3b8' }}>{url.ownerKey}</span>
                                            <span>refs: {url.refCount} | age: {formatAge(url.age)}</span>
                                        </div>
                                        <span style={{ color: '#64748b', marginTop: '2px' }}>{url.source}</span>
                                    </div>
                                ))}
                                {stats.urls.length > 20 && (
                                    <span style={{ color: '#94a3b8', textAlign: 'center' }}>
                                        ... and {stats.urls.length - 20} more
                                    </span>
                                )}
                            </div>
                        </details>
                    </>
                )}
            </div>
        </div>
    );
};

export default MemoryDebugPanel;