/**
 * Stage2 UI - Top Bar
 * 
 * Controls: Undo, Redo, Zoom, Export, Save
 */

import React from 'react';
import { Undo2, Redo2, ZoomIn, ZoomOut, Download, Save, Check, Loader2 } from 'lucide-react';
import type { SaveStatus } from '../orchestrator/stage2.orchestrator';
import './Stage2TopBar.css';

interface Stage2TopBarProps {
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    zoom: number;
    onZoomChange: (zoom: number) => void;
    onExportPng: () => void;
    onExportJson: () => void;
    saveStatus: SaveStatus;
    onSaveVersion: () => void;
}

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function Stage2TopBar({
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    zoom,
    onZoomChange,
    onExportPng,
    onExportJson,
    saveStatus,
    onSaveVersion,
}: Stage2TopBarProps) {
    const zoomPercent = Math.round(zoom * 100);

    const handleZoomIn = () => {
        const nextLevel = ZOOM_LEVELS.find(z => z > zoom) ?? ZOOM_LEVELS[ZOOM_LEVELS.length - 1];
        onZoomChange(nextLevel);
    };

    const handleZoomOut = () => {
        const nextLevel = [...ZOOM_LEVELS].reverse().find(z => z < zoom) ?? ZOOM_LEVELS[0];
        onZoomChange(nextLevel);
    };

    return (
        <header className="stage2-topbar">
            <div className="stage2-topbar-group">
                <h1 className="stage2-topbar-title">Stage</h1>
            </div>

            <div className="stage2-topbar-group stage2-topbar-center">
                {/* History */}
                <button
                    className="stage2-topbar-btn"
                    onClick={onUndo}
                    disabled={!canUndo}
                    title="Undo (Cmd+Z)"
                    aria-label="Undo"
                >
                    <Undo2 size={18} />
                </button>
                <button
                    className="stage2-topbar-btn"
                    onClick={onRedo}
                    disabled={!canRedo}
                    title="Redo (Cmd+Shift+Z)"
                    aria-label="Redo"
                >
                    <Redo2 size={18} />
                </button>

                <div className="stage2-topbar-divider" />

                {/* Zoom */}
                <button
                    className="stage2-topbar-btn"
                    onClick={handleZoomOut}
                    disabled={zoom <= ZOOM_LEVELS[0]}
                    title="Zoom Out"
                    aria-label="Zoom out"
                >
                    <ZoomOut size={18} />
                </button>
                <span className="stage2-topbar-zoom">{zoomPercent}%</span>
                <button
                    className="stage2-topbar-btn"
                    onClick={handleZoomIn}
                    disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
                    title="Zoom In"
                    aria-label="Zoom in"
                >
                    <ZoomIn size={18} />
                </button>
            </div>

            <div className="stage2-topbar-group">
                {/* Export */}
                <div className="stage2-topbar-dropdown">
                    <button className="stage2-topbar-btn" title="Export">
                        <Download size={18} />
                        <span>Export</span>
                    </button>
                    <div className="stage2-topbar-dropdown-menu">
                        <button onClick={onExportPng}>Export PNG</button>
                        <button onClick={onExportJson}>Export JSON</button>
                    </div>
                </div>

                {/* Save */}
                <button
                    className="stage2-topbar-btn stage2-topbar-btn-primary"
                    onClick={onSaveVersion}
                    disabled={saveStatus === 'saving'}
                    title="Save Version"
                >
                    {saveStatus === 'saving' ? (
                        <Loader2 size={18} className="stage2-spin" />
                    ) : saveStatus === 'saved' ? (
                        <Check size={18} />
                    ) : (
                        <Save size={18} />
                    )}
                    <span>{saveStatus === 'saving' ? 'Saving...' : 'Save'}</span>
                </button>
            </div>
        </header>
    );
}
