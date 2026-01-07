/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge - Event Dev Panel
 * 
 * Developer panel for debugging events.
 * Shows last N events, allows filtering, and exports replay.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { eventBus } from '../core/EventBus';
import type { AppEvent } from '../core/EventTypes';
import { AiErrorPanel } from '../ui/components/AiErrorPanel';
import { hydrateAiErrorReports, subscribeToAiErrors } from '../ai/errors';
import type { AiErrorReport } from '../ai/errors/aiError.types';
import { ObjectURLManager } from '../utils/ObjectURLManager';

// Only render in development
const isDev = import.meta.env?.DEV ?? false;

// ============================================
// Event Buffer (for replay functionality)
// ============================================
const eventBuffer: AppEvent[] = [];
const MAX_BUFFER_SIZE = 500;

// Subscribe to all events to build buffer
if (typeof window !== 'undefined') {
    eventBus.on('*', (event: AppEvent) => {
        eventBuffer.push(event);
        if (eventBuffer.length > MAX_BUFFER_SIZE) {
            eventBuffer.shift();
        }
    });
}

function getLastEvents(count: number): AppEvent[] {
    return eventBuffer.slice(-count);
}

function exportReplay(): string {
    return JSON.stringify({
        exportedAt: new Date().toISOString(),
        eventCount: eventBuffer.length,
        events: eventBuffer,
    }, null, 2);
}

// ============================================
// Styles
// ============================================
const styles = {
    container: {
        position: 'fixed' as const,
        bottom: '60px',
        right: '16px',
        width: '400px',
        maxHeight: '500px',
        backgroundColor: 'rgba(15, 15, 25, 0.95)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(12px)',
        zIndex: 9999,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '12px',
        color: '#e5e5e5',
        overflow: 'hidden',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
    },
    title: {
        fontWeight: 600,
        color: '#a5b4fc',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    badge: {
        backgroundColor: '#6366f1',
        color: 'white',
        padding: '2px 6px',
        borderRadius: '4px',
        fontSize: '10px',
    },
    controls: {
        display: 'flex',
        gap: '8px',
        padding: '8px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    },
    input: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '6px',
        padding: '6px 10px',
        color: '#e5e5e5',
        fontSize: '11px',
        outline: 'none',
    },
    eventList: {
        maxHeight: '300px',
        overflowY: 'auto' as const,
        padding: '8px',
    },
    eventItem: {
        padding: '8px 12px',
        marginBottom: '4px',
        borderRadius: '6px',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderLeft: '3px solid',
        cursor: 'pointer',
        transition: 'background-color 0.15s',
    },
    eventType: {
        fontWeight: 500,
        marginBottom: '4px',
    },
    eventMeta: {
        color: '#888',
        fontSize: '10px',
    },
    footer: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    },
    button: {
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        borderRadius: '6px',
        padding: '6px 12px',
        color: '#a5b4fc',
        fontSize: '11px',
        cursor: 'pointer',
        transition: 'all 0.15s',
    },
    toggle: {
        position: 'fixed' as const,
        bottom: '16px',
        right: '16px',
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        backgroundColor: '#6366f1',
        border: 'none',
        color: 'white',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
        zIndex: 9999,
    },
};

// Channel colors
const channelColors: Record<string, string> = {
    app: '#6366f1',
    nav: '#8b5cf6',
    stage: '#3b82f6',
    director: '#ec4899',
    ai: '#10b981',
    db: '#f59e0b',
    history: '#06b6d4',
    ui: '#64748b',
    system: '#ef4444',
    upscale: '#3b82f6',
    enhance: '#10b981',
    generate: '#f59e0b',
    reference: '#8b5cf6',
    concepts: '#ec4899',
    mockup: '#06b6d4',
};

function getChannelColor(type: string): string {
    const prefix = type.split(':')[0]?.toLowerCase() || '';
    return channelColors[prefix] || '#888';
}

// ============================================
// Component
// ============================================
export const EventDevPanel: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [events, setEvents] = useState<AppEvent[]>([]);
    const [filter, setFilter] = useState('');
    const [selectedEvent, setSelectedEvent] = useState<AppEvent | null>(null);
    const [aiReport, setAiReport] = useState<AiErrorReport | null>(null);
    const [aiPanelOpen, setAiPanelOpen] = useState(false);

    // Subscribe to events
    useEffect(() => {
        if (!isOpen) return;

        const unsub = eventBus.on('*', () => {
            // Refresh events list
            let filtered = getLastEvents(50);

            if (filter) {
                filtered = filtered.filter(e =>
                    e.type.toLowerCase().includes(filter.toLowerCase())
                );
            }

            setEvents([...filtered].reverse());
        });

        // Initial load
        setEvents([...getLastEvents(50)].reverse());

        return () => { unsub(); };
    }, [isOpen, filter]);

    useEffect(() => {
        if (!isOpen) return;
        void hydrateAiErrorReports();
        const unsub = subscribeToAiErrors(reports => setAiReport(reports[0] || null));
        return () => unsub();
    }, [isOpen]);

    const handleExport = useCallback(() => {
        const json = exportReplay();
        const blob = new Blob([json], { type: 'application/json' });
        const url = ObjectURLManager.create(blob, 'eventDevPanel', 'exportReplay');
        const a = document.createElement('a');
        a.href = url;
        a.download = `event-replay-${Date.now()}.json`;
        a.click();
        requestAnimationFrame(() => ObjectURLManager.release(url));
    }, []);

    if (!isDev) return null;

    return (
        <>
            {/* Toggle Button */}
            <button
                style={styles.toggle}
                onClick={() => setIsOpen(!isOpen)}
                title="Event Dev Panel"
            >
                ⚡
            </button>

            {/* Panel */}
            {isOpen && (
                <div style={styles.container}>
                    {/* Header */}
                    <div style={styles.header}>
                        <div style={styles.title}>
                            ⚡ Event Bus
                            <span style={styles.badge}>
                                {eventBuffer.length}
                            </span>
                        </div>
                        <button
                            style={{ ...styles.button, padding: '4px 8px' }}
                            onClick={() => setIsOpen(false)}
                        >
                            ✕
                        </button>
                    </div>

                    {/* Controls */}
                    <div style={styles.controls}>
                        <input
                            style={styles.input}
                            placeholder="Filter by type..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                        <button style={styles.button} onClick={() => navigator.clipboard.writeText(exportReplay())}>Copy Replay</button>
                        {aiReport && <button style={styles.button} onClick={() => setAiPanelOpen(true)}>AI Errors</button>}
                    </div>

                    {/* Event List */}
                    <div style={styles.eventList}>
                        {events.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                                No events yet
                            </div>
                        ) : (
                            events.map((event) => (
                                <div
                                    key={event.id}
                                    style={{
                                        ...styles.eventItem,
                                        borderLeftColor: getChannelColor(event.type),
                                    }}
                                    onClick={() => setSelectedEvent(selectedEvent?.id === event.id ? null : event)}
                                >
                                    <div style={styles.eventType}>
                                        {event.type.split(':').pop()}
                                    </div>
                                    <div style={styles.eventMeta}>
                                        {event.type.split(':')[0]} • {new Date(event.timestamp).toLocaleTimeString()}
                                    </div>
                                    {selectedEvent?.id === event.id && (
                                        <pre style={{
                                            marginTop: '8px',
                                            padding: '8px',
                                            backgroundColor: 'rgba(0,0,0,0.3)',
                                            borderRadius: '4px',
                                            fontSize: '10px',
                                            overflow: 'auto',
                                            maxHeight: '100px',
                                        }}>
                                            {JSON.stringify(event.payload, null, 2)}
                                        </pre>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    <div style={styles.footer}>
                        <div style={{ color: '#666' }}>
                            Buffer: {eventBuffer.length}/{MAX_BUFFER_SIZE}
                        </div>
                        <button style={styles.button} onClick={handleExport}>
                            Export Replay
                        </button>
                    </div>
                </div>
            )}
            {aiReport && (
                <AiErrorPanel
                    report={aiReport}
                    isOpen={aiPanelOpen}
                    onClose={() => setAiPanelOpen(false)}
                />
            )}
        </>
    );
};

export default EventDevPanel;
