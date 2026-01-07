/**
 * Stage2 Engine Tests - State Reducer
 */

import { describe, it, expect } from 'vitest';
import { stage2Reducer, createInitialState, getSelectedObject, getSortedObjects } from '../engine/stage2.state';
import { createTextObject, createShapeObject, createImageObject } from '../engine/stage2.commands';
import type { Stage2Scene, Stage2Action } from '../engine/stage2.types';

describe('stage2Reducer', () => {
    describe('createInitialState', () => {
        it('creates valid initial state with defaults', () => {
            const state = createInitialState();

            expect(state.id).toBeDefined();
            expect(state.name).toBe('Untitled');
            expect(state.objects).toEqual([]);
            expect(state.selectedId).toBeNull();
            expect(state.zoom).toBe(1);
            expect(state.canvasSize).toEqual({ width: 800, height: 600 });
            expect(state.backgroundColor).toBe('#ffffff');
        });

        it('accepts custom options', () => {
            const state = createInitialState({ name: 'My Canvas', zoom: 1.5 });

            expect(state.name).toBe('My Canvas');
            expect(state.zoom).toBe(1.5);
        });
    });

    describe('ADD_OBJECT', () => {
        it('adds object and selects it', () => {
            const state = createInitialState();
            const textObj = createTextObject('Hello');

            const newState = stage2Reducer(state, { type: 'ADD_OBJECT', payload: textObj });

            expect(newState.objects).toHaveLength(1);
            expect(newState.objects[0].id).toBe(textObj.id);
            expect(newState.selectedId).toBe(textObj.id);
        });

        it('assigns correct zIndex based on object count', () => {
            let state = createInitialState();
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: createTextObject('First') });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: createShapeObject('rectangle') });

            expect(state.objects[0].zIndex).toBe(0);
            expect(state.objects[1].zIndex).toBe(1);
        });
    });

    describe('UPDATE_TRANSFORM', () => {
        it('updates object transform properties', () => {
            let state = createInitialState();
            const textObj = createTextObject('Test');
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: textObj });

            state = stage2Reducer(state, {
                type: 'UPDATE_TRANSFORM',
                payload: { id: textObj.id, transform: { x: 200, y: 150 } }
            });

            expect(state.objects[0].transform.x).toBe(200);
            expect(state.objects[0].transform.y).toBe(150);
        });
    });

    describe('DELETE_OBJECT', () => {
        it('removes object and clears selection if deleted', () => {
            let state = createInitialState();
            const textObj = createTextObject('Test');
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: textObj });
            expect(state.selectedId).toBe(textObj.id);

            state = stage2Reducer(state, { type: 'DELETE_OBJECT', payload: { id: textObj.id } });

            expect(state.objects).toHaveLength(0);
            expect(state.selectedId).toBeNull();
        });

        it('reindexes zIndex after deletion', () => {
            let state = createInitialState();
            const obj1 = createTextObject('First');
            const obj2 = createTextObject('Second');
            const obj3 = createTextObject('Third');

            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj1 });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj2 });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj3 });

            state = stage2Reducer(state, { type: 'DELETE_OBJECT', payload: { id: obj2.id } });

            expect(state.objects).toHaveLength(2);
            expect(state.objects[0].zIndex).toBe(0);
            expect(state.objects[1].zIndex).toBe(1);
        });
    });

    describe('SET_SELECTION', () => {
        it('sets selectedId', () => {
            let state = createInitialState();
            const textObj = createTextObject('Test');
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: textObj });
            state = stage2Reducer(state, { type: 'SET_SELECTION', payload: { id: null } });

            expect(state.selectedId).toBeNull();

            state = stage2Reducer(state, { type: 'SET_SELECTION', payload: { id: textObj.id } });
            expect(state.selectedId).toBe(textObj.id);
        });
    });

    describe('REORDER_LAYER', () => {
        it('moves object to front', () => {
            let state = createInitialState();
            const obj1 = createTextObject('First');
            const obj2 = createTextObject('Second');
            const obj3 = createTextObject('Third');

            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj1 });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj2 });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj3 });

            state = stage2Reducer(state, { type: 'REORDER_LAYER', payload: { id: obj1.id, direction: 'front' } });

            const sorted = getSortedObjects(state);
            expect(sorted[sorted.length - 1].id).toBe(obj1.id);
        });

        it('moves object to back', () => {
            let state = createInitialState();
            const obj1 = createTextObject('First');
            const obj2 = createTextObject('Second');
            const obj3 = createTextObject('Third');

            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj1 });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj2 });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj3 });

            state = stage2Reducer(state, { type: 'REORDER_LAYER', payload: { id: obj3.id, direction: 'back' } });

            const sorted = getSortedObjects(state);
            expect(sorted[0].id).toBe(obj3.id);
        });
    });

    describe('SET_ZOOM', () => {
        it('clamps zoom between 0.25 and 4', () => {
            let state = createInitialState();

            state = stage2Reducer(state, { type: 'SET_ZOOM', payload: { zoom: 0.1 } });
            expect(state.zoom).toBe(0.25);

            state = stage2Reducer(state, { type: 'SET_ZOOM', payload: { zoom: 10 } });
            expect(state.zoom).toBe(4);

            state = stage2Reducer(state, { type: 'SET_ZOOM', payload: { zoom: 1.5 } });
            expect(state.zoom).toBe(1.5);
        });
    });

    describe('CLEAR_SCENE', () => {
        it('resets scene but keeps id and canvas size', () => {
            let state = createInitialState({ canvasSize: { width: 1200, height: 900 } });
            const originalId = state.id;

            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: createTextObject('Test') });
            state = stage2Reducer(state, { type: 'CLEAR_SCENE' });

            expect(state.id).toBe(originalId);
            expect(state.objects).toHaveLength(0);
            expect(state.canvasSize).toEqual({ width: 1200, height: 900 });
        });
    });
});

describe('Selectors', () => {
    describe('getSelectedObject', () => {
        it('returns null when nothing selected', () => {
            const state = createInitialState();
            expect(getSelectedObject(state)).toBeNull();
        });

        it('returns selected object', () => {
            let state = createInitialState();
            const textObj = createTextObject('Test');
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: textObj });

            const selected = getSelectedObject(state);
            expect(selected?.id).toBe(textObj.id);
        });
    });

    describe('getSortedObjects', () => {
        it('returns objects sorted by zIndex', () => {
            let state = createInitialState();
            const obj1 = createTextObject('A');
            const obj2 = createTextObject('B');

            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj1 });
            state = stage2Reducer(state, { type: 'ADD_OBJECT', payload: obj2 });

            const sorted = getSortedObjects(state);
            expect(sorted[0].zIndex).toBeLessThan(sorted[1].zIndex);
        });
    });
});
