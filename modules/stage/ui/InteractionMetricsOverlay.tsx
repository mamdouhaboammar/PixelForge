/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState } from 'react';
import { useInteractionState, getMetricsSnapshot, InteractionSession } from '../interaction';

/**
 * Development overlay to visualize interaction performance metrics
 * Only renders in DEV mode
 */
export const InteractionMetricsOverlay: React.FC = () => {
    // Only show in development
    if (!import.meta.env?.DEV) return null;

    const { session, isAnyInteractionActive } = useInteractionState();
    const [metrics, setMetrics] = useState(() => getMetricsSnapshot());
    const [isVisible, setIsVisible] = useState(false);

    // Toggle visibility with Shift+D
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.shiftKey && e.key === 'D') {
                setIsVisible(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Update metrics periodically
    useEffect(() => {
        if (!isVisible) return;

        const interval = setInterval(() => {
            setMetrics(getMetricsSnapshot());
        }, 100); // 10fps update rate for metrics UI

        return () => clearInterval(interval);
    }, [isVisible]);

    if (!isVisible) return null;

    // Derived values
    const fps = metrics.avgFrameTime > 0 ? 1000 / metrics.avgFrameTime : 60;

    return (
        <div className="fixed bottom-4 right-4 z-[9999] bg-black/80 text-green-400 p-4 rounded-lg font-mono text-xs shadow-xl pointer-events-none backdrop-blur-sm border border-green-900/50">
            <div className="flex justify-between items-center mb-2 border-b border-green-900/50 pb-1">
                <span className="font-bold text-green-300">INTERACTION METRICS</span>
                <span className={`w-2 h-2 rounded-full ${isAnyInteractionActive ? 'bg-green-500 animate-pulse' : 'bg-gray-700'}`} />
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                <div className="text-gray-400">FPS:</div>
                <div className={fps < 55 ? 'text-red-400' : 'text-green-400'}>
                    {fps.toFixed(1)}
                </div>

                <div className="text-gray-400">Frame Time:</div>
                <div className={metrics.avgFrameTime > 16.6 ? 'text-red-400' : 'text-green-400'}>
                    {metrics.avgFrameTime.toFixed(2)}ms
                </div>

                <div className="text-gray-400">Move Events:</div>
                <div>{metrics.moveEventsCount}</div>

                <div className="text-gray-400">rAF Applies:</div>
                <div>{metrics.rafAppliesCount}</div>

                <div className="text-gray-400">Commits:</div>
                <div>{metrics.commitsCount}</div>

                <div className="text-gray-400">Active Id:</div>
                <div className="truncate max-w-[100px]">{session?.objectId || '-'}</div>
            </div>

            <div className="mt-2 pt-2 border-t border-green-900/50 text-[10px] text-gray-500">
                Shift+D to toggle
            </div>
        </div>
    );
};