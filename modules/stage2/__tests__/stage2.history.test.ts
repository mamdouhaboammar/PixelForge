/**
 * Stage2 Engine Tests - History (Undo/Redo)
 */

import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useStage2History } from '../engine/stage2.history';
import { createInitialState } from '../engine/stage2.state';
import { createTextObject } from '../engine/stage2.commands';

describe('useStage2History', () => {
    const getInitialState = () => createInitialState();

    it('initializes with given state', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));

        expect(result.current.state).toBeDefined();
        expect(result.current.canUndo).toBe(false);
        expect(result.current.canRedo).toBe(false);
    });

    it('tracks mutations in history', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));
        const textObj = createTextObject('Test');

        act(() => {
            result.current.dispatch({ type: 'ADD_OBJECT', payload: textObj });
        });

        expect(result.current.state.objects).toHaveLength(1);
        expect(result.current.canUndo).toBe(true);
        expect(result.current.canRedo).toBe(false);
    });

    it('undoes last action', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));
        const textObj = createTextObject('Test');

        act(() => {
            result.current.dispatch({ type: 'ADD_OBJECT', payload: textObj });
        });

        expect(result.current.state.objects).toHaveLength(1);

        act(() => {
            result.current.undo();
        });

        expect(result.current.state.objects).toHaveLength(0);
        expect(result.current.canUndo).toBe(false);
        expect(result.current.canRedo).toBe(true);
    });

    it('redoes undone action', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));
        const textObj = createTextObject('Test');

        act(() => {
            result.current.dispatch({ type: 'ADD_OBJECT', payload: textObj });
        });

        act(() => {
            result.current.undo();
        });

        act(() => {
            result.current.redo();
        });

        expect(result.current.state.objects).toHaveLength(1);
        expect(result.current.canRedo).toBe(false);
    });

    it('does not add SET_SELECTION to history', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));
        const textObj = createTextObject('Test');

        act(() => {
            result.current.dispatch({ type: 'ADD_OBJECT', payload: textObj });
        });

        act(() => {
            result.current.dispatch({ type: 'SET_SELECTION', payload: { id: null } });
        });

        // Only 1 undo step (ADD_OBJECT), selection changes don't add to history
        expect(result.current.historyLength).toBe(2); // past:1 + present:1
    });

    it('does not add SET_ZOOM to history', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));

        act(() => {
            result.current.dispatch({ type: 'SET_ZOOM', payload: { zoom: 2 } });
        });

        expect(result.current.state.zoom).toBe(2);
        expect(result.current.canUndo).toBe(false); // Zoom doesn't create history entry
    });

    it('clears future on new action after undo', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));
        const textObj1 = createTextObject('First');
        const textObj2 = createTextObject('Second');

        act(() => {
            result.current.dispatch({ type: 'ADD_OBJECT', payload: textObj1 });
        });

        act(() => {
            result.current.undo();
        });

        expect(result.current.canRedo).toBe(true);

        act(() => {
            result.current.dispatch({ type: 'ADD_OBJECT', payload: textObj2 });
        });

        expect(result.current.canRedo).toBe(false); // Future cleared
        expect(result.current.state.objects[0].id).toBe(textObj2.id);
    });

    it('resets history with new state', () => {
        const { result } = renderHook(() => useStage2History(getInitialState()));
        const textObj = createTextObject('Test');

        act(() => {
            result.current.dispatch({ type: 'ADD_OBJECT', payload: textObj });
        });

        const newState = createInitialState({ name: 'New Canvas' });

        act(() => {
            result.current.reset(newState);
        });

        expect(result.current.state.name).toBe('New Canvas');
        expect(result.current.state.objects).toHaveLength(0);
        expect(result.current.canUndo).toBe(false);
        expect(result.current.canRedo).toBe(false);
    });
});
