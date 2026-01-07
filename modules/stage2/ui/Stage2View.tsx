/**
 * Stage2 UI - Main View Container
 * 
 * Layout: TopBar + LeftBar + Canvas + Inspector
 * Error boundary wrapped.
 */

import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useStage2Orchestrator } from '../orchestrator/stage2.orchestrator';
import { Stage2TopBar } from './Stage2TopBar';
import { Stage2LeftBar } from './Stage2LeftBar';
import { Stage2Canvas } from './Stage2Canvas';
import { Stage2Inspector } from './Stage2Inspector';
import { Stage2EmptyState } from './Stage2EmptyState';
import { getSelectedObject } from '../engine/stage2.state';
import './Stage2View.css';

function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
    return (
        <div className="stage2-error" role="alert">
            <h2>Something went wrong</h2>
            <pre>{error.message}</pre>
            <button onClick={resetErrorBoundary}>Try again</button>
        </div>
    );
}

function Stage2ViewContent() {
    const orchestrator = useStage2Orchestrator();
    const selectedObject = getSelectedObject(orchestrator.state);

    if (orchestrator.isLoading) {
        return (
            <div className="stage2-loading">
                <div className="stage2-loading-spinner" />
                <p>Loading canvas...</p>
            </div>
        );
    }

    const isEmpty = orchestrator.state.objects.length === 0;

    return (
        <div className="stage2-view">
            <Stage2TopBar
                canUndo={orchestrator.canUndo}
                canRedo={orchestrator.canRedo}
                onUndo={orchestrator.undo}
                onRedo={orchestrator.redo}
                zoom={orchestrator.state.zoom}
                onZoomChange={(z) => orchestrator.dispatch({ type: 'SET_ZOOM', payload: { zoom: z } })}
                onExportPng={orchestrator.exportPng}
                onExportJson={orchestrator.exportJson}
                saveStatus={orchestrator.saveStatus}
                onSaveVersion={() => orchestrator.saveVersion(`Version ${Date.now()}`)}
            />

            <div className="stage2-main">
                <Stage2LeftBar
                    onAddText={orchestrator.addText}
                    onAddImage={orchestrator.addImage}
                    onAddShape={orchestrator.addShape}
                    onAddIcon={orchestrator.addIcon}
                />

                <div className="stage2-canvas-wrapper">
                    {isEmpty ? (
                        <Stage2EmptyState
                            onAddText={orchestrator.addText}
                            onAddShape={() => orchestrator.addShape('rectangle')}
                        />
                    ) : (
                        <Stage2Canvas
                            state={orchestrator.state}
                            dispatch={orchestrator.dispatch}
                            stageRef={orchestrator.stageRef}
                        />
                    )}
                </div>

                {selectedObject && (
                    <Stage2Inspector
                        object={selectedObject}
                        onUpdate={(updates) =>
                            orchestrator.dispatch({
                                type: 'UPDATE_OBJECT',
                                payload: { id: selectedObject.id, updates }
                            })
                        }
                        onUpdateTransform={(transform) =>
                            orchestrator.dispatch({
                                type: 'UPDATE_TRANSFORM',
                                payload: { id: selectedObject.id, transform }
                            })
                        }
                        onDelete={orchestrator.deleteSelected}
                        onReorder={(dir) =>
                            orchestrator.dispatch({
                                type: 'REORDER_LAYER',
                                payload: { id: selectedObject.id, direction: dir }
                            })
                        }
                    />
                )}
            </div>
        </div>
    );
}

export function Stage2View() {
    return (
        <ErrorBoundary FallbackComponent={ErrorFallback}>
            <Stage2ViewContent />
        </ErrorBoundary>
    );
}
