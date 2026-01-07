/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { CanvasState, CanvasLayer, Point, Transform } from './types';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface CanvasStore extends CanvasState {
    // Actions
    addLayer: (layer: Omit<CanvasLayer, 'id' | 'zIndex'>) => void;
    removeLayer: (id: string) => void;
    updateLayer: (id: string, updates: Partial<CanvasLayer>) => void;
    setSelection: (ids: string[]) => void;
    setTransform: (id: string, transform: Partial<Transform>) => void;
    reorderLayer: (id: string, newIndex: number) => void;
    setZoom: (zoom: number) => void;
    setOffset: (offset: Point) => void;
    reset: () => void;
}

export const useCanvasStore = create<CanvasStore>()(
    immer((set) => ({
        width: 1920,
        height: 1080,
        layers: [],
        selectedLayerIds: [],
        backgroundColor: '#1a1a1a',
        zoom: 1,
        offset: { x: 0, y: 0 },

        addLayer: (layerData) => set((state) => {
            const newLayer: CanvasLayer = {
                id: crypto.randomUUID(),
                zIndex: state.layers.length,
                ...layerData
            };
            state.layers.push(newLayer);
            state.selectedLayerIds = [newLayer.id];
        }),

        removeLayer: (id) => set((state) => {
            state.layers = state.layers.filter(l => l.id !== id);
            state.selectedLayerIds = state.selectedLayerIds.filter(selId => selId !== id);
        }),

        updateLayer: (id, updates) => set((state) => {
            const layer = state.layers.find(l => l.id === id);
            if (layer) {
                Object.assign(layer, updates);
            }
        }),

        setSelection: (ids) => set((state) => {
            state.selectedLayerIds = ids;
        }),

        setTransform: (id, transform) => set((state) => {
            const layer = state.layers.find(l => l.id === id);
            if (layer) {
                Object.assign(layer.transform, transform);
            }
        }),

        reorderLayer: (id, newIndex) => set((state) => {
            const oldIndex = state.layers.findIndex(l => l.id === id);
            if (oldIndex === -1) return;

            const [item] = state.layers.splice(oldIndex, 1);
            state.layers.splice(newIndex, 0, item);

            // Re-index zIndices
            state.layers.forEach((l, idx) => {
                l.zIndex = idx;
            });
        }),

        setZoom: (zoom) => set((state) => {
            state.zoom = Math.max(0.1, Math.min(5, zoom));
        }),

        setOffset: (offset) => set((state) => {
            state.offset = offset;
        }),

        reset: () => set((state) => {
            state.layers = [];
            state.selectedLayerIds = [];
            state.zoom = 1;
            state.offset = { x: 0, y: 0 };
        })
    }))
);
