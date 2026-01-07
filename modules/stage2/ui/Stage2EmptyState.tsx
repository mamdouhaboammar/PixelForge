/**
 * Stage2 UI - Empty State
 * 
 * Shown when canvas has no objects.
 */

import React from 'react';
import { Plus, Type, Square } from 'lucide-react';
import './Stage2EmptyState.css';

interface Stage2EmptyStateProps {
    onAddText: () => void;
    onAddShape: () => void;
}

export function Stage2EmptyState({ onAddText, onAddShape }: Stage2EmptyStateProps) {
    return (
        <div className="stage2-empty">
            <div className="stage2-empty-icon">
                <Plus size={32} />
            </div>
            <h3 className="stage2-empty-title">Start creating</h3>
            <p className="stage2-empty-desc">
                Add elements to your canvas using the toolbar on the left
            </p>
            <div className="stage2-empty-actions">
                <button onClick={onAddText}>
                    <Type size={16} />
                    Add Text
                </button>
                <button onClick={onAddShape}>
                    <Square size={16} />
                    Add Shape
                </button>
            </div>
        </div>
    );
}
