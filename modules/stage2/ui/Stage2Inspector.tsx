/**
 * Stage2 UI - Inspector Panel
 * 
 * Right panel for editing selected object properties.
 */

import React from 'react';
import { Trash2, ArrowUp, ArrowDown, ChevronsUp, ChevronsDown } from 'lucide-react';
import type { Stage2Object, Stage2Transform } from '../engine/stage2.types';
import './Stage2Inspector.css';

interface Stage2InspectorProps {
    object: Stage2Object;
    onUpdate: (updates: Partial<Stage2Object>) => void;
    onUpdateTransform: (transform: Partial<Stage2Transform>) => void;
    onDelete: () => void;
    onReorder: (direction: 'front' | 'back' | 'forward' | 'backward') => void;
}

export function Stage2Inspector({
    object,
    onUpdate,
    onUpdateTransform,
    onDelete,
    onReorder,
}: Stage2InspectorProps) {
    return (
        <aside className="stage2-inspector">
            <div className="stage2-inspector-header">
                <span className="stage2-inspector-type">
                    {object.type.charAt(0).toUpperCase() + object.type.slice(1)}
                </span>
                <button
                    className="stage2-inspector-delete"
                    onClick={onDelete}
                    title="Delete"
                    aria-label="Delete object"
                >
                    <Trash2 size={16} />
                </button>
            </div>

            {/* Position */}
            <div className="stage2-inspector-section">
                <label className="stage2-inspector-label">Position</label>
                <div className="stage2-inspector-row">
                    <div className="stage2-inspector-field">
                        <span>X</span>
                        <input
                            type="number"
                            value={Math.round(object.transform.x)}
                            onChange={(e) => onUpdateTransform({ x: Number(e.target.value) })}
                        />
                    </div>
                    <div className="stage2-inspector-field">
                        <span>Y</span>
                        <input
                            type="number"
                            value={Math.round(object.transform.y)}
                            onChange={(e) => onUpdateTransform({ y: Number(e.target.value) })}
                        />
                    </div>
                </div>
            </div>

            {/* Size */}
            <div className="stage2-inspector-section">
                <label className="stage2-inspector-label">Size</label>
                <div className="stage2-inspector-row">
                    <div className="stage2-inspector-field">
                        <span>W</span>
                        <input
                            type="number"
                            value={Math.round(object.transform.width)}
                            onChange={(e) => onUpdateTransform({ width: Number(e.target.value) })}
                            min={10}
                        />
                    </div>
                    <div className="stage2-inspector-field">
                        <span>H</span>
                        <input
                            type="number"
                            value={Math.round(object.transform.height)}
                            onChange={(e) => onUpdateTransform({ height: Number(e.target.value) })}
                            min={10}
                        />
                    </div>
                </div>
            </div>

            {/* Type-specific controls */}
            {object.type === 'text' && (
                <div className="stage2-inspector-section">
                    <label className="stage2-inspector-label">Text</label>
                    <textarea
                        className="stage2-inspector-textarea"
                        value={object.content}
                        onChange={(e) => onUpdate({ content: e.target.value } as any)}
                        rows={3}
                    />
                    <div className="stage2-inspector-row">
                        <div className="stage2-inspector-field">
                            <span>Size</span>
                            <input
                                type="number"
                                value={object.fontSize}
                                onChange={(e) => onUpdate({ fontSize: Number(e.target.value) } as any)}
                                min={8}
                                max={120}
                            />
                        </div>
                        <div className="stage2-inspector-field">
                            <span>Color</span>
                            <input
                                type="color"
                                value={object.fill}
                                onChange={(e) => onUpdate({ fill: e.target.value } as any)}
                            />
                        </div>
                    </div>
                </div>
            )}

            {object.type === 'shape' && (
                <div className="stage2-inspector-section">
                    <label className="stage2-inspector-label">Style</label>
                    <div className="stage2-inspector-row">
                        <div className="stage2-inspector-field">
                            <span>Fill</span>
                            <input
                                type="color"
                                value={object.fill === 'transparent' ? '#ffffff' : object.fill}
                                onChange={(e) => onUpdate({ fill: e.target.value } as any)}
                            />
                        </div>
                        <div className="stage2-inspector-field">
                            <span>Stroke</span>
                            <input
                                type="color"
                                value={object.stroke}
                                onChange={(e) => onUpdate({ stroke: e.target.value } as any)}
                            />
                        </div>
                    </div>
                </div>
            )}

            {object.type === 'image' && (
                <div className="stage2-inspector-section">
                    <label className="stage2-inspector-label">Opacity</label>
                    <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        value={object.opacity}
                        onChange={(e) => onUpdate({ opacity: Number(e.target.value) } as any)}
                        className="stage2-inspector-slider"
                    />
                </div>
            )}

            {/* Layer order */}
            <div className="stage2-inspector-section">
                <label className="stage2-inspector-label">Layer</label>
                <div className="stage2-inspector-layer-btns">
                    <button onClick={() => onReorder('front')} title="Bring to Front">
                        <ChevronsUp size={16} />
                    </button>
                    <button onClick={() => onReorder('forward')} title="Bring Forward">
                        <ArrowUp size={16} />
                    </button>
                    <button onClick={() => onReorder('backward')} title="Send Backward">
                        <ArrowDown size={16} />
                    </button>
                    <button onClick={() => onReorder('back')} title="Send to Back">
                        <ChevronsDown size={16} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
