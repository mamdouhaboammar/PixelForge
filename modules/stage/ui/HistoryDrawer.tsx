/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - History Drawer
 * Visual timeline of scene history with restore functionality
 */

import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    History,
    RotateCcw,
    Camera,
    Sparkles,
    Settings,
    ChevronRight,
    Clock
} from 'lucide-react';
import {
    useHistoryDrawerOpen,
    useActiveSceneId,
    useCanUndo,
    useCanRedo,
    useStageStore
} from '../store';
import { commandStack } from '../history/commandStack';
import './HistoryDrawer.css';

interface HistoryDrawerProps {
    onClose?: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ onClose }) => {
    const isOpen = useHistoryDrawerOpen();
    const activeSceneId = useActiveSceneId();
    const canUndo = useCanUndo();
    const canRedo = useCanRedo();
    const setUIState = useStageStore((s) => s.setUIState);
    const undo = useStageStore((s) => s.undo);
    const redo = useStageStore((s) => s.redo);

    // Get history entries for active scene
    const historyEntries = activeSceneId
        ? commandStack.getHistory(activeSceneId)
        : [];

    // Handle close
    const handleClose = useCallback(() => {
        setUIState({ historyDrawerOpen: false });
        onClose?.();
    }, [setUIState, onClose]);

    // Keyboard shortcut: ESC to close
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                handleClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, handleClose]);

    const handleUndo = () => {
        if (activeSceneId && canUndo) {
            undo(activeSceneId);
        }
    };

    const handleRedo = () => {
        if (activeSceneId && canRedo) {
            redo(activeSceneId);
        }
    };

    const getEntryIcon = (label: string) => {
        if (label.toLowerCase().includes('snapshot')) return <Camera className="entry-icon" />;
        if (label.toLowerCase().includes('render')) return <Sparkles className="entry-icon" />;
        return <Settings className="entry-icon" />;
    };

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatRelativeTime = (timestamp: number) => {
        const now = Date.now();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return formatTime(timestamp);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="history-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                    />

                    {/* Drawer */}
                    <motion.div
                        className="history-drawer"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    >
                        {/* Header */}
                        <div className="drawer-header">
                            <div className="header-title">
                                <History className="header-icon" />
                                <h2>History</h2>
                            </div>
                            <button className="close-btn" onClick={handleClose} aria-label="Close">
                                <X />
                            </button>
                        </div>

                        {/* Quick Actions */}
                        <div className="quick-actions">
                            <button
                                className="quick-action undo"
                                onClick={handleUndo}
                                disabled={!canUndo}
                            >
                                <RotateCcw className="action-icon" />
                                <span>Undo</span>
                            </button>
                            <button
                                className="quick-action redo"
                                onClick={handleRedo}
                                disabled={!canRedo}
                            >
                                <RotateCcw className="action-icon flipped" />
                                <span>Redo</span>
                            </button>
                        </div>

                        {/* Timeline */}
                        <div className="history-timeline">
                            {historyEntries.length === 0 ? (
                                <div className="empty-state">
                                    <Clock className="empty-icon" />
                                    <p>No history yet</p>
                                    <span>Changes will appear here as you work</span>
                                </div>
                            ) : (
                                <div className="timeline-list">
                                    {historyEntries.map((entry, index) => (
                                        <motion.div
                                            key={entry.id}
                                            className={`timeline-entry ${index === 0 ? 'current' : ''}`}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <div className="entry-marker">
                                                <div className="marker-dot" />
                                                {index < historyEntries.length - 1 && <div className="marker-line" />}
                                            </div>

                                            <div className="entry-content">
                                                <div className="entry-header">
                                                    {getEntryIcon(entry.label)}
                                                    <span className="entry-label">{entry.label}</span>
                                                </div>
                                                <span className="entry-time">{formatRelativeTime(entry.createdAt)}</span>
                                            </div>

                                            {index !== 0 && (
                                                <button
                                                    className="restore-btn"
                                                    onClick={() => {
                                                        // Restore to this point would apply inverse patches
                                                        console.log('[HistoryDrawer] Restore to:', entry.id);
                                                    }}
                                                    aria-label="Restore to this point"
                                                >
                                                    <ChevronRight />
                                                </button>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="drawer-footer">
                            <span className="shortcut-hint">
                                Press <kbd>Shift</kbd> + <kbd>H</kbd> to toggle
                            </span>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default HistoryDrawer;
