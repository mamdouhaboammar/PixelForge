/**
 * Stage2 Engine - Undo/Redo History
 * 
 * State-based history using snapshots.
 * Max 50 states to prevent memory bloat.
 */

import { useState, useCallback, useRef } from 'react';
import type { Stage2Scene, Stage2Action } from './stage2.types';
import { stage2Reducer } from './stage2.state';

const MAX_HISTORY = 50;

interface HistoryState {
    past: Stage2Scene[];
    present: Stage2Scene;
    future: Stage2Scene[];
}

export interface Stage2HistoryAPI {
    state: Stage2Scene;
    dispatch: (action: Stage2Action) => void;
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    reset: (scene: Stage2Scene) => void;
    historyLength: number;
}

/**
 * Custom hook for managing Stage2 state with undo/redo history.
 * Uses state-based snapshots (not command pattern) for simplicity.
 */
export function useStage2History(initialState: Stage2Scene): Stage2HistoryAPI {
    const [history, setHistory] = useState<HistoryState>({
        past: [],
        present: initialState,
        future: [],
    });

    // Track if we should skip adding to history (for internal updates)
    const skipHistoryRef = useRef(false);

    const dispatch = useCallback((action: Stage2Action) => {
        setHistory(prev => {
            const newPresent = stage2Reducer(prev.present, action);

            // Don't add to history for selection changes or zoom
            const skipHistory =
                action.type === 'SET_SELECTION' ||
                action.type === 'SET_ZOOM' ||
                skipHistoryRef.current;

            if (skipHistory) {
                return { ...prev, present: newPresent };
            }

            // Add current state to past, clear future
            const newPast = [...prev.past, prev.present].slice(-MAX_HISTORY);
            return {
                past: newPast,
                present: newPresent,
                future: [],
            };
        });
    }, []);

    const undo = useCallback(() => {
        setHistory(prev => {
            if (prev.past.length === 0) return prev;

            const newPast = prev.past.slice(0, -1);
            const newPresent = prev.past[prev.past.length - 1];
            const newFuture = [prev.present, ...prev.future];

            return {
                past: newPast,
                present: newPresent,
                future: newFuture,
            };
        });
    }, []);

    const redo = useCallback(() => {
        setHistory(prev => {
            if (prev.future.length === 0) return prev;

            const newFuture = prev.future.slice(1);
            const newPresent = prev.future[0];
            const newPast = [...prev.past, prev.present];

            return {
                past: newPast,
                present: newPresent,
                future: newFuture,
            };
        });
    }, []);

    const reset = useCallback((scene: Stage2Scene) => {
        setHistory({
            past: [],
            present: scene,
            future: [],
        });
    }, []);

    return {
        state: history.present,
        dispatch,
        undo,
        redo,
        canUndo: history.past.length > 0,
        canRedo: history.future.length > 0,
        reset,
        historyLength: history.past.length + 1 + history.future.length,
    };
}
