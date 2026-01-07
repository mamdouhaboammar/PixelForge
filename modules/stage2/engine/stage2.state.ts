/**
 * Stage2 Engine - Pure Reducer for Scene State
 * 
 * All state mutations go through this reducer.
 * Pure functions only - no side effects.
 */

import type { Stage2Scene, Stage2Action, Stage2Object, Stage2Transform } from './stage2.types';

// ============================================
// Initial State Factory
// ============================================

export function createInitialState(options?: Partial<Stage2Scene>): Stage2Scene {
    return {
        id: crypto.randomUUID(),
        name: 'Untitled',
        objects: [],
        selectedId: null,
        zoom: 1,
        canvasSize: { width: 800, height: 600 },
        backgroundColor: '#ffffff',
        ...options,
    };
}

// ============================================
// Reducer
// ============================================

export function stage2Reducer(state: Stage2Scene, action: Stage2Action): Stage2Scene {
    switch (action.type) {
        case 'ADD_OBJECT': {
            const newObject = {
                ...action.payload,
                zIndex: state.objects.length,
            };
            return {
                ...state,
                objects: [...state.objects, newObject],
                selectedId: newObject.id,
            };
        }

        case 'UPDATE_OBJECT': {
            const { id, updates } = action.payload;
            return {
                ...state,
                objects: state.objects.map(obj =>
                    obj.id === id ? { ...obj, ...updates } as Stage2Object : obj
                ),
            };
        }

        case 'UPDATE_TRANSFORM': {
            const { id, transform } = action.payload;
            return {
                ...state,
                objects: state.objects.map(obj =>
                    obj.id === id
                        ? { ...obj, transform: { ...obj.transform, ...transform } }
                        : obj
                ),
            };
        }

        case 'DELETE_OBJECT': {
            const { id } = action.payload;
            const filtered = state.objects.filter(obj => obj.id !== id);
            // Reindex zIndex
            const reindexed = filtered.map((obj, idx) => ({ ...obj, zIndex: idx }));
            return {
                ...state,
                objects: reindexed,
                selectedId: state.selectedId === id ? null : state.selectedId,
            };
        }

        case 'SET_SELECTION': {
            return {
                ...state,
                selectedId: action.payload.id,
            };
        }

        case 'REORDER_LAYER': {
            const { id, direction } = action.payload;
            const objects = [...state.objects];
            const idx = objects.findIndex(obj => obj.id === id);
            if (idx === -1) return state;

            let newIdx = idx;
            switch (direction) {
                case 'front':
                    newIdx = objects.length - 1;
                    break;
                case 'back':
                    newIdx = 0;
                    break;
                case 'forward':
                    newIdx = Math.min(idx + 1, objects.length - 1);
                    break;
                case 'backward':
                    newIdx = Math.max(idx - 1, 0);
                    break;
            }

            if (newIdx !== idx) {
                const [removed] = objects.splice(idx, 1);
                objects.splice(newIdx, 0, removed);
            }

            // Reindex zIndex
            const reindexed = objects.map((obj, i) => ({ ...obj, zIndex: i }));
            return { ...state, objects: reindexed };
        }

        case 'SET_ZOOM': {
            return {
                ...state,
                zoom: Math.max(0.25, Math.min(4, action.payload.zoom)),
            };
        }

        case 'SET_CANVAS_SIZE': {
            return {
                ...state,
                canvasSize: action.payload,
            };
        }

        case 'SET_BACKGROUND': {
            return {
                ...state,
                backgroundColor: action.payload.color,
            };
        }

        case 'LOAD_SCENE': {
            return action.payload;
        }

        case 'CLEAR_SCENE': {
            return createInitialState({
                id: state.id,
                canvasSize: state.canvasSize
            });
        }

        default:
            return state;
    }
}

// ============================================
// Selectors (pure functions)
// ============================================

export function getSelectedObject(state: Stage2Scene): Stage2Object | null {
    if (!state.selectedId) return null;
    return state.objects.find(obj => obj.id === state.selectedId) ?? null;
}

export function getObjectById(state: Stage2Scene, id: string): Stage2Object | null {
    return state.objects.find(obj => obj.id === id) ?? null;
}

export function getSortedObjects(state: Stage2Scene): Stage2Object[] {
    return [...state.objects].sort((a, b) => a.zIndex - b.zIndex);
}
