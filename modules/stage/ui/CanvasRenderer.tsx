/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React, { useEffect } from 'react';
import { useCanvasStore } from '../canvas/CanvasStore';
import { CanvasLayer } from '../canvas/types';
import { Move, Trash2 } from 'lucide-react';
import { useDraggable } from '../interaction';

export const CanvasRenderer: React.FC = () => {
    const { layers, width, height, backgroundColor, zoom, offset, updateLayer, removeLayer, selectedLayerIds, setSelection } = useCanvasStore();

    const handleDragOver = (e: React.DragEvent) => e.preventDefault();

    return (
        <div
            className="relative overflow-hidden shadow-2xl border border-gray-800"
            style={{
                width: width * zoom,
                height: height * zoom,
                backgroundColor,
                transform: `translate(${offset.x}px, ${offset.y}px)`
            }}
            onDragOver={handleDragOver}
        >
            {layers.map(layer => (
                <LayerItem
                    key={layer.id}
                    layer={layer}
                    isSelected={selectedLayerIds.includes(layer.id)}
                    onSelect={() => setSelection([layer.id])}
                    onDelete={() => removeLayer(layer.id)}
                    zoom={zoom}
                />
            ))}
        </div>
    );
};

interface LayerItemProps {
    layer: CanvasLayer;
    isSelected: boolean;
    onSelect: () => void;
    onDelete: () => void;
    zoom: number;
}

const LayerItem: React.FC<LayerItemProps> = ({ layer, isSelected, onSelect, onDelete, zoom }) => {
    if (!layer.visible) return null;

    // Use interaction hook for high-performance dragging
    const { handlers, elementRef, state } = useDraggable(layer.id, layer.transform, {
        disabled: layer.locked,
        // Match existing centering logic: translate(x,y) -> translate(-50%, -50%)
        composeTransform: (t) => `translate(${t.position.x}px, ${t.position.y}px) translate(-50%, -50%) rotate(${t.rotation}deg) scale(${t.scale})`,
        onDragStart: () => {
            if (!isSelected) {
                onSelect();
            }
        }
    });

    const isInteracting = state.isInteracting;

    const style: React.CSSProperties = {
        position: 'absolute',
        left: 0,
        top: 0,
        // When interacting, the hook controls the transform directly via ref
        // When not interacting, we use the store state
        transform: isInteracting
            ? undefined // let hook control it
            : `translate(${layer.transform.position.x}px, ${layer.transform.position.y}px) translate(-50%, -50%) rotate(${layer.transform.rotation}deg) scale(${layer.transform.scale})`,
        opacity: layer.opacity,
        zIndex: layer.zIndex,
        width: layer.style?.width,
        height: layer.style?.height,
        ...layer.style,
        cursor: isInteracting ? 'grabbing' : (isSelected ? 'move' : 'pointer'),
        border: isSelected ? '2px solid #a855f7' : 'none',
        // Critical: disable touch action to allow pointer events for generic dragging
        touchAction: 'none',
    };

    return (
        <div
            ref={elementRef as React.RefObject<HTMLDivElement>}
            style={style}
            onClick={(e) => { e.stopPropagation(); onSelect(); }}
            {...handlers}
            className="group relative select-none"
        >
            {/* Render Content based on Type */}
            {layer.type === 'IMAGE' && layer.contentUrl && (
                <img src={layer.contentUrl} alt={layer.name} className="w-full h-full object-cover pointer-events-none" />
            )}

            {layer.type === 'TEXT' && (
                <div className="w-full h-full flex items-center justify-center whitespace-pre-wrap">
                    {layer.text}
                </div>
            )}

            {layer.type === 'SHAPE' && (
                <div className="w-full h-full" />
            )}

            {/* Selection Controls (Simple) */}
            {isSelected && !isInteracting && (
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex gap-2">
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        className="p-1 bg-red-500 text-white rounded shadow-md hover:bg-red-600"
                        title="Delete Layer"
                        onPointerDown={(e) => e.stopPropagation()} // Prevent drag start
                    >
                        <Trash2 size={12} />
                    </button>
                    <div className="p-1 bg-purple-500 text-white rounded shadow-md">
                        <Move size={12} />
                    </div>
                </div>
            )}
        </div>
    );
};