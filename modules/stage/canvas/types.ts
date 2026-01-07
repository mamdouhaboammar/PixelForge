/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


export interface Point {
    x: number;
    y: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface Transform {
    position: Point;
    scale: number;
    rotation: number; // In degrees
}

export interface CanvasLayer {
    id: string;
    type: 'IMAGE' | 'TEXT' | 'SHAPE';
    name: string;
    visible: boolean;
    locked: boolean;
    opacity: number;
    transform: Transform;
    zIndex: number;

    // Content Data
    contentUrl?: string; // For Images
    text?: string;       // For Text
    style?: any;         // CSS-like style object
}

export interface CanvasState {
    width: number;
    height: number;
    layers: CanvasLayer[];
    selectedLayerIds: string[];
    backgroundColor: string;
    zoom: number;
    offset: Point;
}
