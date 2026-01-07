/**
 * Stage2 Engine - Command Creators
 * 
 * Factory functions for creating Stage2 actions.
 * Makes dispatching actions cleaner and type-safe.
 */

import type {
    Stage2Action,
    Stage2Object,
    Stage2TextObject,
    Stage2ImageObject,
    Stage2ShapeObject,
    Stage2IconObject,
    Stage2Transform,
    Stage2ShapeKind
} from './stage2.types';

// ============================================
// ID Generator
// ============================================

export function generateObjectId(): string {
    return `obj_${crypto.randomUUID().slice(0, 8)}`;
}

// ============================================
// Default Values
// ============================================

const DEFAULT_TRANSFORM: Stage2Transform = {
    x: 100,
    y: 100,
    width: 150,
    height: 50,
    rotation: 0,
};

// ============================================
// Object Creators
// ============================================

export function createTextObject(
    content: string,
    position?: Partial<Stage2Transform>
): Stage2TextObject {
    return {
        id: generateObjectId(),
        type: 'text',
        transform: { ...DEFAULT_TRANSFORM, height: 40, ...position },
        zIndex: 0,
        content,
        fontSize: 18,
        fontFamily: 'Inter, sans-serif',
        fill: '#1a1a1a',
        align: 'left',
    };
}

export function createImageObject(
    src: string,
    position?: Partial<Stage2Transform>
): Stage2ImageObject {
    return {
        id: generateObjectId(),
        type: 'image',
        transform: { ...DEFAULT_TRANSFORM, width: 200, height: 150, ...position },
        zIndex: 0,
        src,
        opacity: 1,
    };
}

export function createShapeObject(
    shapeKind: Stage2ShapeKind,
    position?: Partial<Stage2Transform>
): Stage2ShapeObject {
    const size = shapeKind === 'line'
        ? { width: 150, height: 4 }
        : { width: 100, height: 100 };

    return {
        id: generateObjectId(),
        type: 'shape',
        transform: { ...DEFAULT_TRANSFORM, ...size, ...position },
        zIndex: 0,
        shapeKind,
        fill: shapeKind === 'line' ? 'transparent' : '#e0e0e0',
        stroke: '#1a1a1a',
        strokeWidth: shapeKind === 'line' ? 2 : 1,
    };
}

export function createIconObject(
    svgCode: string,
    position?: Partial<Stage2Transform>
): Stage2IconObject {
    return {
        id: generateObjectId(),
        type: 'icon',
        transform: { ...DEFAULT_TRANSFORM, width: 48, height: 48, ...position },
        zIndex: 0,
        svgCode,
        fill: '#1a1a1a',
    };
}

// ============================================
// Action Creators
// ============================================

export function addObject(object: Stage2Object): Stage2Action {
    return { type: 'ADD_OBJECT', payload: object };
}

export function addText(content: string, position?: Partial<Stage2Transform>): Stage2Action {
    return addObject(createTextObject(content, position));
}

export function addImage(src: string, position?: Partial<Stage2Transform>): Stage2Action {
    return addObject(createImageObject(src, position));
}

export function addShape(kind: Stage2ShapeKind, position?: Partial<Stage2Transform>): Stage2Action {
    return addObject(createShapeObject(kind, position));
}

export function addIcon(svgCode: string, position?: Partial<Stage2Transform>): Stage2Action {
    return addObject(createIconObject(svgCode, position));
}

export function updateObject(id: string, updates: Partial<Stage2Object>): Stage2Action {
    return { type: 'UPDATE_OBJECT', payload: { id, updates } };
}

export function updateTransform(id: string, transform: Partial<Stage2Transform>): Stage2Action {
    return { type: 'UPDATE_TRANSFORM', payload: { id, transform } };
}

export function deleteObject(id: string): Stage2Action {
    return { type: 'DELETE_OBJECT', payload: { id } };
}

export function setSelection(id: string | null): Stage2Action {
    return { type: 'SET_SELECTION', payload: { id } };
}

export function reorderLayer(id: string, direction: 'front' | 'back' | 'forward' | 'backward'): Stage2Action {
    return { type: 'REORDER_LAYER', payload: { id, direction } };
}

export function setZoom(zoom: number): Stage2Action {
    return { type: 'SET_ZOOM', payload: { zoom } };
}

export function setCanvasSize(width: number, height: number): Stage2Action {
    return { type: 'SET_CANVAS_SIZE', payload: { width, height } };
}

export function setBackground(color: string): Stage2Action {
    return { type: 'SET_BACKGROUND', payload: { color } };
}

export function loadScene(scene: import('./stage2.types').Stage2Scene): Stage2Action {
    return { type: 'LOAD_SCENE', payload: scene };
}

export function clearScene(): Stage2Action {
    return { type: 'CLEAR_SCENE' };
}
