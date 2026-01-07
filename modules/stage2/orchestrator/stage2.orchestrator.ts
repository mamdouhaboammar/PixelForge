/**
 * Stage2 Orchestrator
 * 
 * Main hook combining state, history, persistence, and keyboard shortcuts.
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import type Konva from 'konva';
import { createInitialState } from '../engine/stage2.state';
import { useStage2History } from '../engine/stage2.history';
import { stage2Vault, debouncedSaveDraft } from '../persistence/stage2.vault';
import { exportAndDownloadPng, exportAndDownloadJson } from '../engine/stage2.export';
import type { Stage2Scene, Stage2Action, Stage2ShapeKind, Stage2Transform } from '../engine/stage2.types';
import * as commands from '../engine/stage2.commands';

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

export interface Stage2OrchestratorAPI {
    // State
    state: Stage2Scene;
    dispatch: (action: Stage2Action) => void;

    // History
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;

    // Stage ref for export
    stageRef: React.RefObject<Konva.Stage>;

    // Save status
    saveStatus: SaveStatus;
    lastSavedAt: number | null;

    // Actions
    addText: () => void;
    addImage: (src: string) => void;
    addShape: (kind: Stage2ShapeKind) => void;
    addIcon: (svgCode: string) => void;
    deleteSelected: () => void;

    // Export
    exportPng: () => Promise<void>;
    exportJson: () => void;

    // Versions
    saveVersion: (name: string) => Promise<void>;

    // Loading state
    isLoading: boolean;
}

export function useStage2Orchestrator(): Stage2OrchestratorAPI {
    const [isLoading, setIsLoading] = useState(true);
    const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
    const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

    const stageRef = useRef<Konva.Stage>(null);
    const initialStateRef = useRef<Stage2Scene | null>(null);

    // Initialize with empty state, will be replaced when draft loads
    const history = useStage2History(createInitialState());

    // Load draft on mount
    useEffect(() => {
        let mounted = true;

        stage2Vault.loadDraft()
            .then(draft => {
                if (!mounted) return;
                if (draft) {
                    history.reset(draft);
                    initialStateRef.current = draft;
                } else {
                    initialStateRef.current = history.state;
                }
                setIsLoading(false);
            })
            .catch(err => {
                console.error('[Stage2] Failed to load draft:', err);
                if (mounted) setIsLoading(false);
            });

        return () => { mounted = false; };
    }, []);

    // Auto-save on state change
    useEffect(() => {
        if (isLoading) return;

        // Compare with initial to detect changes
        const hasChanges = JSON.stringify(history.state) !== JSON.stringify(initialStateRef.current);

        if (hasChanges) {
            setSaveStatus('saving');
            debouncedSaveDraft(history.state);

            // Mark as saved after debounce
            const timeout = setTimeout(() => {
                setSaveStatus('saved');
                setLastSavedAt(Date.now());
                initialStateRef.current = history.state;
            }, 2100);

            return () => clearTimeout(timeout);
        }
    }, [history.state, isLoading]);

    // Keyboard shortcuts
    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            const isMod = e.metaKey || e.ctrlKey;

            // Undo: Cmd/Ctrl + Z
            if (isMod && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                history.undo();
            }
            // Redo: Cmd/Ctrl + Shift + Z
            if (isMod && e.key === 'z' && e.shiftKey) {
                e.preventDefault();
                history.redo();
            }
            // Delete: Backspace or Delete
            if ((e.key === 'Backspace' || e.key === 'Delete') && history.state.selectedId) {
                // Don't delete if focused on input
                if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
                e.preventDefault();
                history.dispatch(commands.deleteObject(history.state.selectedId));
            }
            // Deselect: Escape
            if (e.key === 'Escape' && history.state.selectedId) {
                history.dispatch(commands.setSelection(null));
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [history]);

    // Action handlers
    const addText = useCallback(() => {
        const centerX = history.state.canvasSize.width / 2 - 75;
        const centerY = history.state.canvasSize.height / 2 - 20;
        history.dispatch(commands.addText('New Text', { x: centerX, y: centerY }));
    }, [history]);

    const addImage = useCallback((src: string) => {
        const centerX = history.state.canvasSize.width / 2 - 100;
        const centerY = history.state.canvasSize.height / 2 - 75;
        history.dispatch(commands.addImage(src, { x: centerX, y: centerY }));
    }, [history]);

    const addShape = useCallback((kind: Stage2ShapeKind) => {
        const centerX = history.state.canvasSize.width / 2 - 50;
        const centerY = history.state.canvasSize.height / 2 - 50;
        history.dispatch(commands.addShape(kind, { x: centerX, y: centerY }));
    }, [history]);

    const addIcon = useCallback((svgCode: string) => {
        const centerX = history.state.canvasSize.width / 2 - 24;
        const centerY = history.state.canvasSize.height / 2 - 24;
        history.dispatch(commands.addIcon(svgCode, { x: centerX, y: centerY }));
    }, [history]);

    const deleteSelected = useCallback(() => {
        if (history.state.selectedId) {
            history.dispatch(commands.deleteObject(history.state.selectedId));
        }
    }, [history]);

    const exportPng = useCallback(async () => {
        if (!stageRef.current) return;
        await exportAndDownloadPng(stageRef, `stage-${Date.now()}.png`);
    }, []);

    const exportJson = useCallback(() => {
        exportAndDownloadJson(history.state, `stage-${Date.now()}.json`);
    }, [history.state]);

    const saveVersion = useCallback(async (name: string) => {
        await stage2Vault.saveVersion(history.state, name);
        setSaveStatus('saved');
        setLastSavedAt(Date.now());
    }, [history.state]);

    return {
        state: history.state,
        dispatch: history.dispatch,
        undo: history.undo,
        redo: history.redo,
        canUndo: history.canUndo,
        canRedo: history.canRedo,
        stageRef,
        saveStatus,
        lastSavedAt,
        addText,
        addImage,
        addShape,
        addIcon,
        deleteSelected,
        exportPng,
        exportJson,
        saveVersion,
        isLoading,
    };
}
