/**
 * Stage2 Engine - Core Type Definitions
 * 
 * Simple, focused types for the mini-canvas editor.
 */

// ============================================
// Object Types
// ============================================

export type Stage2ObjectType = 'text' | 'image' | 'shape' | 'icon';
export type Stage2ShapeKind = 'rectangle' | 'circle' | 'line';

export interface Stage2Transform {
    x: number;
    y: number;
    width: number;
    height: number;
    rotation?: number;
}

export interface Stage2BaseObject {
    id: string;
    type: Stage2ObjectType;
    transform: Stage2Transform;
    zIndex: number;
    locked?: boolean;
}

export interface Stage2TextObject extends Stage2BaseObject {
    type: 'text';
    content: string;
    fontSize: number;
    fontFamily: string;
    fill: string;
    align: 'left' | 'center' | 'right';
}

export interface Stage2ImageObject extends Stage2BaseObject {
    type: 'image';
    src: string; // base64 or URL
    opacity: number;
}

export interface Stage2ShapeObject extends Stage2BaseObject {
    type: 'shape';
    shapeKind: Stage2ShapeKind;
    fill: string;
    stroke: string;
    strokeWidth: number;
}

export interface Stage2IconObject extends Stage2BaseObject {
    type: 'icon';
    svgCode: string;
    fill: string;
}

export type Stage2Object =
    | Stage2TextObject
    | Stage2ImageObject
    | Stage2ShapeObject
    | Stage2IconObject;

// ============================================
// Scene State
// ============================================

export interface Stage2CanvasSize {
    width: number;
    height: number;
}

export interface Stage2Scene {
    id: string;
    name: string;
    objects: Stage2Object[];
    selectedId: string | null;
    zoom: number;
    canvasSize: Stage2CanvasSize;
    backgroundColor: string;
}

// ============================================
// Actions
// ============================================

export type Stage2Action =
    | { type: 'ADD_OBJECT'; payload: Stage2Object }
    | { type: 'UPDATE_OBJECT'; payload: { id: string; updates: Partial<Stage2Object> } }
    | { type: 'UPDATE_TRANSFORM'; payload: { id: string; transform: Partial<Stage2Transform> } }
    | { type: 'DELETE_OBJECT'; payload: { id: string } }
    | { type: 'SET_SELECTION'; payload: { id: string | null } }
    | { type: 'REORDER_LAYER'; payload: { id: string; direction: 'front' | 'back' | 'forward' | 'backward' } }
    | { type: 'SET_ZOOM'; payload: { zoom: number } }
    | { type: 'SET_CANVAS_SIZE'; payload: Stage2CanvasSize }
    | { type: 'SET_BACKGROUND'; payload: { color: string } }
    | { type: 'LOAD_SCENE'; payload: Stage2Scene }
    | { type: 'CLEAR_SCENE' };

// ============================================
// Persistence
// ============================================

export interface Stage2Draft {
    id: string;
    scene: Stage2Scene;
    updatedAt: number;
    isAutoSave: boolean;
}

export interface Stage2Version {
    id: string;
    name: string;
    scene: Stage2Scene;
    createdAt: number;
    thumbnail?: string;
}

// ============================================
// Snap Guides
// ============================================

export interface Stage2SnapLine {
    orientation: 'horizontal' | 'vertical';
    position: number;
    type: 'center' | 'edge';
}

// ============================================
// Export Options
// ============================================

export interface Stage2ExportOptions {
    format: 'png' | 'json' | 'svg';
    pixelRatio?: number;
    backgroundColor?: string;
    includeTransparent?: boolean;
}
