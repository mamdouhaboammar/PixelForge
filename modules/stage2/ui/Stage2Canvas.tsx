/**
 * Stage2 UI - Canvas Component
 * 
 * Konva canvas with object rendering and interaction.
 */

import React, { useRef, useEffect, useCallback, useState, memo } from 'react';
import { Stage, Layer, Rect, Circle, Text, Image as KonvaImage, Line, Group, Transformer } from 'react-konva';
import type Konva from 'konva';
import type { Stage2Scene, Stage2Object, Stage2Action, Stage2SnapLine } from '../engine/stage2.types';
import { getSortedObjects } from '../engine/stage2.state';
import { calculateSnap } from '../engine/stage2.snap';
import './Stage2Canvas.css';

interface Stage2CanvasProps {
    state: Stage2Scene;
    dispatch: (action: Stage2Action) => void;
    stageRef: React.RefObject<Konva.Stage>;
}

// Memoized shape renderer
const ShapeRenderer = memo(function ShapeRenderer({
    obj,
    isSelected,
    onSelect,
}: {
    obj: Stage2Object;
    isSelected: boolean;
    onSelect: () => void;
}) {
    const shapeRef = useRef<Konva.Shape>(null);

    const commonProps = {
        x: obj.transform.x,
        y: obj.transform.y,
        width: obj.transform.width,
        height: obj.transform.height,
        rotation: obj.transform.rotation ?? 0,
        draggable: true,
        onClick: onSelect,
        onTap: onSelect,
    };

    switch (obj.type) {
        case 'text':
            return (
                <Text
                    ref={shapeRef as any}
                    {...commonProps}
                    text={obj.content}
                    fontSize={obj.fontSize}
                    fontFamily={obj.fontFamily}
                    fill={obj.fill}
                    align={obj.align}
                />
            );

        case 'shape':
            if (obj.shapeKind === 'circle') {
                return (
                    <Circle
                        ref={shapeRef as any}
                        x={obj.transform.x + obj.transform.width / 2}
                        y={obj.transform.y + obj.transform.height / 2}
                        radius={Math.min(obj.transform.width, obj.transform.height) / 2}
                        fill={obj.fill}
                        stroke={obj.stroke}
                        strokeWidth={obj.strokeWidth}
                        draggable
                        onClick={onSelect}
                        onTap={onSelect}
                    />
                );
            }
            if (obj.shapeKind === 'line') {
                return (
                    <Line
                        ref={shapeRef as any}
                        points={[
                            obj.transform.x,
                            obj.transform.y,
                            obj.transform.x + obj.transform.width,
                            obj.transform.y,
                        ]}
                        stroke={obj.stroke}
                        strokeWidth={obj.strokeWidth}
                        draggable
                        onClick={onSelect}
                        onTap={onSelect}
                    />
                );
            }
            // Rectangle
            return (
                <Rect
                    ref={shapeRef as any}
                    {...commonProps}
                    fill={obj.fill}
                    stroke={obj.stroke}
                    strokeWidth={obj.strokeWidth}
                    cornerRadius={4}
                />
            );

        case 'image':
            return <ImageShape obj={obj} onSelect={onSelect} />;

        case 'icon':
            // For icons, render as an image from SVG
            return <IconShape obj={obj} onSelect={onSelect} />;

        default:
            return null;
    }
});

// Image shape with loading
function ImageShape({ obj, onSelect }: { obj: Extract<Stage2Object, { type: 'image' }>; onSelect: () => void }) {
    const [image, setImage] = useState<HTMLImageElement | null>(null);

    useEffect(() => {
        const img = new window.Image();
        img.src = obj.src;
        img.onload = () => setImage(img);
    }, [obj.src]);

    if (!image) {
        return (
            <Rect
                x={obj.transform.x}
                y={obj.transform.y}
                width={obj.transform.width}
                height={obj.transform.height}
                fill="#f0f0f0"
                stroke="#ddd"
                strokeWidth={1}
            />
        );
    }

    return (
        <KonvaImage
            x={obj.transform.x}
            y={obj.transform.y}
            width={obj.transform.width}
            height={obj.transform.height}
            image={image}
            opacity={obj.opacity}
            draggable
            onClick={onSelect}
            onTap={onSelect}
        />
    );
}

// Icon shape (SVG to image)
function IconShape({ obj, onSelect }: { obj: Extract<Stage2Object, { type: 'icon' }>; onSelect: () => void }) {
    const [image, setImage] = useState<HTMLImageElement | null>(null);

    useEffect(() => {
        // Convert SVG to data URL
        const svgBlob = new Blob([obj.svgCode], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(svgBlob);

        const img = new window.Image();
        img.src = url;
        img.onload = () => {
            setImage(img);
            URL.revokeObjectURL(url);
        };

        return () => URL.revokeObjectURL(url);
    }, [obj.svgCode]);

    if (!image) {
        return (
            <Rect
                x={obj.transform.x}
                y={obj.transform.y}
                width={obj.transform.width}
                height={obj.transform.height}
                fill="#f0f0f0"
            />
        );
    }

    return (
        <KonvaImage
            x={obj.transform.x}
            y={obj.transform.y}
            width={obj.transform.width}
            height={obj.transform.height}
            image={image}
            draggable
            onClick={onSelect}
            onTap={onSelect}
        />
    );
}

// Snap guides renderer
function SnapGuides({ guides, canvasSize }: { guides: Stage2SnapLine[]; canvasSize: { width: number; height: number } }) {
    return (
        <>
            {guides.map((guide, i) => (
                <Line
                    key={i}
                    points={
                        guide.orientation === 'vertical'
                            ? [guide.position, 0, guide.position, canvasSize.height]
                            : [0, guide.position, canvasSize.width, guide.position]
                    }
                    stroke="#2563eb"
                    strokeWidth={1}
                    dash={[4, 4]}
                />
            ))}
        </>
    );
}

export function Stage2Canvas({ state, dispatch, stageRef }: Stage2CanvasProps) {
    const transformerRef = useRef<Konva.Transformer>(null);
    const [snapGuides, setSnapGuides] = useState<Stage2SnapLine[]>([]);
    const dragRef = useRef<{ id: string; startX: number; startY: number } | null>(null);

    const sortedObjects = getSortedObjects(state);
    const selectedObj = state.selectedId
        ? state.objects.find(o => o.id === state.selectedId)
        : null;

    // Handle selection
    const handleSelect = useCallback((id: string) => {
        dispatch({ type: 'SET_SELECTION', payload: { id } });
    }, [dispatch]);

    // Handle deselect (click on empty canvas)
    const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
        if (e.target === e.target.getStage()) {
            dispatch({ type: 'SET_SELECTION', payload: { id: null } });
        }
    }, [dispatch]);

    // Handle drag start
    const handleDragStart = useCallback((e: Konva.KonvaEventObject<DragEvent>, id: string) => {
        // Select on drag start
        dispatch({ type: 'SET_SELECTION', payload: { id } });
        dragRef.current = {
            id,
            startX: e.target.x(),
            startY: e.target.y(),
        };
    }, [dispatch]);

    // Handle drag move (with snapping)
    const handleDragMove = useCallback((e: Konva.KonvaEventObject<DragEvent>, id: string) => {
        const obj = state.objects.find(o => o.id === id);
        if (!obj) return;

        const x = e.target.x();
        const y = e.target.y();

        const snapResult = calculateSnap(
            { ...obj.transform, x, y },
            state.objects,
            state.canvasSize,
            id
        );

        // Apply snap
        e.target.x(snapResult.x);
        e.target.y(snapResult.y);

        setSnapGuides(snapResult.guides);
    }, [state.objects, state.canvasSize]);

    // Handle drag end
    const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>, id: string) => {
        const x = e.target.x();
        const y = e.target.y();

        dispatch({
            type: 'UPDATE_TRANSFORM',
            payload: { id, transform: { x, y } },
        });

        setSnapGuides([]);
        dragRef.current = null;
    }, [dispatch]);

    // Handle transform end (resize)
    const handleTransformEnd = useCallback((e: Konva.KonvaEventObject<Event>) => {
        if (!state.selectedId) return;

        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();

        // Reset scale
        node.scaleX(1);
        node.scaleY(1);

        dispatch({
            type: 'UPDATE_TRANSFORM',
            payload: {
                id: state.selectedId,
                transform: {
                    x: node.x(),
                    y: node.y(),
                    width: Math.max(10, node.width() * scaleX),
                    height: Math.max(10, node.height() * scaleY),
                    rotation: node.rotation(),
                },
            },
        });
    }, [state.selectedId, dispatch]);

    // Update transformer when selection changes
    useEffect(() => {
        if (!transformerRef.current || !stageRef.current) return;

        if (state.selectedId) {
            const node = stageRef.current.findOne(`#${state.selectedId}`);
            if (node) {
                transformerRef.current.nodes([node]);
                transformerRef.current.getLayer()?.batchDraw();
            }
        } else {
            transformerRef.current.nodes([]);
        }
    }, [state.selectedId, stageRef]);

    return (
        <div className="stage2-canvas">
            <Stage
                ref={stageRef}
                width={state.canvasSize.width * state.zoom}
                height={state.canvasSize.height * state.zoom}
                scaleX={state.zoom}
                scaleY={state.zoom}
                onClick={handleStageClick}
                onTap={handleStageClick}
                style={{ background: state.backgroundColor }}
            >
                <Layer>
                    {/* Background */}
                    <Rect
                        x={0}
                        y={0}
                        width={state.canvasSize.width}
                        height={state.canvasSize.height}
                        fill={state.backgroundColor}
                        listening={false}
                    />

                    {/* Objects */}
                    {sortedObjects.map(obj => (
                        <Group
                            key={obj.id}
                            id={obj.id}
                            onDragStart={(e) => handleDragStart(e, obj.id)}
                            onDragMove={(e) => handleDragMove(e, obj.id)}
                            onDragEnd={(e) => handleDragEnd(e, obj.id)}
                            onTransformEnd={handleTransformEnd}
                        >
                            <ShapeRenderer
                                obj={obj}
                                isSelected={state.selectedId === obj.id}
                                onSelect={() => handleSelect(obj.id)}
                            />
                        </Group>
                    ))}

                    {/* Snap guides */}
                    <SnapGuides guides={snapGuides} canvasSize={state.canvasSize} />

                    {/* Transformer */}
                    <Transformer
                        ref={transformerRef}
                        boundBoxFunc={(oldBox, newBox) => {
                            // Limit resize
                            if (newBox.width < 10 || newBox.height < 10) {
                                return oldBox;
                            }
                            return newBox;
                        }}
                    />
                </Layer>
            </Stage>
        </div>
    );
}
