
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Output Gallery (Virtualized)
 * Display and manage rendered outputs per scene
 * Uses TanStack Virtual for efficient rendering of large galleries
 */

import React, { useState, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Star,
    Pin,
    Download,
    Trash2,
    Maximize2,
    Grid,
    List,
    X,
    Image as ImageIcon
} from 'lucide-react';
import { useActiveSceneId, useStageStore } from '../store';
import { StageOutput } from '../core/types';
import './OutputGallery.css';

interface OutputGalleryProps {
    outputs?: StageOutput[];
    onPin?: (outputId: string) => void;
    onRate?: (outputId: string, rating: number) => void;
    onDownload?: (output: StageOutput) => void;
    onDelete?: (outputId: string) => void;
}

// Constants for virtualization
const GRID_ITEM_HEIGHT = 220; // Height of each output card in grid mode
const LIST_ITEM_HEIGHT = 100; // Height of each output card in list mode
const COLUMNS_GRID = 3; // Number of columns in grid mode

export const OutputGallery: React.FC<OutputGalleryProps> = ({
    outputs: propOutputs,
    onPin,
    onRate,
    onDownload,
    onDelete
}) => {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [selectedOutput, setSelectedOutput] = useState<StageOutput | null>(null);
    const parentRef = useRef<HTMLDivElement>(null);

    const activeSceneId = useActiveSceneId();
    const storeOutputs = useStageStore((s) => s.outputs);
    const pinOutput = useStageStore((s) => s.pinOutput);
    const rateOutput = useStageStore((s) => s.rateOutput);

    // Use prop outputs if provided, otherwise filter from store
    const outputs = useMemo(() => {
        if (propOutputs) return propOutputs;
        return (Object.values(storeOutputs) as StageOutput[]).filter(o => o.sceneId === activeSceneId);
    }, [propOutputs, storeOutputs, activeSceneId]);

    // Sort: pinned first, then by rating, then by date
    const sortedOutputs = useMemo(() => {
        return [...outputs].sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            if ((b.rating || 0) !== (a.rating || 0)) return (b.rating || 0) - (a.rating || 0);
            return b.createdAt - a.createdAt;
        });
    }, [outputs]);

    // For grid mode, group items into rows
    const rowCount = viewMode === 'grid'
        ? Math.ceil(sortedOutputs.length / COLUMNS_GRID)
        : sortedOutputs.length;

    const itemHeight = viewMode === 'grid' ? GRID_ITEM_HEIGHT : LIST_ITEM_HEIGHT;

    // Virtualizer for efficient rendering
    const virtualizer = useVirtualizer({
        count: rowCount,
        getScrollElement: () => parentRef.current,
        estimateSize: () => itemHeight,
        overscan: 3, // Render 3 extra items above/below viewport
    });

    const handlePin = (outputId: string) => {
        if (onPin) {
            onPin(outputId);
        } else if (activeSceneId) {
            pinOutput(activeSceneId, outputId);
        }
    };

    const handleRate = (outputId: string, rating: number) => {
        if (onRate) {
            onRate(outputId, rating);
        } else {
            rateOutput(outputId, rating as 1 | 2 | 3 | 4 | 5);
        }
    };

    const handleDownload = async (output: StageOutput) => {
        if (onDownload) {
            onDownload(output);
            return;
        }

        if (!output.assetId) return;

        try {
            console.log('[OutputGallery] Download output:', output.id, 'asset:', output.assetId);
        } catch (e) {
            console.error('[OutputGallery] Download failed:', e);
        }
    };

    const StarRating = ({ rating, outputId }: { rating: number; outputId: string }) => (
        <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    className={`star-btn ${star <= rating ? 'active' : ''}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleRate(outputId, star === rating ? 0 : star);
                    }}
                    aria-label={`Rate ${star} stars`}
                >
                    <Star className="star-icon" />
                </button>
            ))}
        </div>
    );

    const renderOutputCard = (output: StageOutput, index: number) => (
        <div
            key={output.id}
            className={`output-card ${output.isPinned ? 'pinned' : ''}`}
            onClick={() => setSelectedOutput(output)}
        >
            {/* Thumbnail */}
            <div className="output-thumbnail">
                {output.thumbnailUrl ? (
                    <img
                        src={output.thumbnailUrl}
                        alt={`Output ${index + 1}`}
                        loading="lazy" // Native lazy loading for visible items
                    />
                ) : (
                    <div className="placeholder-thumb">
                        <ImageIcon />
                    </div>
                )}

                {/* Badges */}
                {output.isPinned && (
                    <div className="badge pinned-badge">
                        <Pin />
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="output-actions">
                <button
                    className={`action-btn pin ${output.isPinned ? 'active' : ''}`}
                    onClick={(e) => { e.stopPropagation(); handlePin(output.id); }}
                    aria-label={output.isPinned ? 'Unpin' : 'Pin'}
                >
                    <Pin />
                </button>
                <button
                    className="action-btn download"
                    onClick={(e) => { e.stopPropagation(); handleDownload(output); }}
                    aria-label="Download"
                >
                    <Download />
                </button>
                <button
                    className="action-btn expand"
                    onClick={(e) => { e.stopPropagation(); setSelectedOutput(output); }}
                    aria-label="Expand"
                >
                    <Maximize2 />
                </button>
                {onDelete && (
                    <button
                        className="action-btn delete"
                        onClick={(e) => { e.stopPropagation(); onDelete(output.id); }}
                        aria-label="Delete"
                    >
                        <Trash2 />
                    </button>
                )}
            </div>

            {/* Rating */}
            <StarRating rating={output.rating || 0} outputId={output.id} />

            {/* Meta */}
            <div className="output-meta">
                <span className="output-date">
                    {new Date(output.createdAt).toLocaleDateString()}
                </span>
            </div>
        </div>
    );

    if (outputs.length === 0) {
        return (
            <div className="output-gallery empty">
                <div className="empty-state">
                    <ImageIcon className="empty-icon" />
                    <p>No outputs yet</p>
                    <span>Rendered images will appear here</span>
                </div>
            </div>
        );
    }

    return (
        <div className="output-gallery">
            {/* Header */}
            <div className="gallery-header">
                <span className="output-count">{outputs.length} output{outputs.length !== 1 ? 's' : ''}</span>
                <div className="view-toggle">
                    <button
                        className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                        onClick={() => setViewMode('grid')}
                        aria-label="Grid view"
                    >
                        <Grid />
                    </button>
                    <button
                        className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                        onClick={() => setViewMode('list')}
                        aria-label="List view"
                    >
                        <List />
                    </button>
                </div>
            </div>

            {/* Virtualized Gallery Container */}
            <div
                ref={parentRef}
                className={`gallery-content virtualized ${viewMode}`}
                style={{ height: '500px', overflow: 'auto' }}
            >
                <div
                    style={{
                        height: `${virtualizer.getTotalSize()}px`,
                        width: '100%',
                        position: 'relative',
                    }}
                >
                    {virtualizer.getVirtualItems().map((virtualRow) => {
                        if (viewMode === 'grid') {
                            // Grid mode: each virtual row contains COLUMNS_GRID items
                            const startIndex = virtualRow.index * COLUMNS_GRID;
                            const rowItems = sortedOutputs.slice(startIndex, startIndex + COLUMNS_GRID);

                            return (
                                <div
                                    key={virtualRow.key}
                                    className="gallery-row grid"
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: `${virtualRow.size}px`,
                                        transform: `translateY(${virtualRow.start}px)`,
                                        display: 'flex',
                                        gap: '16px',
                                    }}
                                >
                                    {rowItems.map((output, i) => renderOutputCard(output, startIndex + i))}
                                </div>
                            );
                        } else {
                            // List mode: one item per row
                            const output = sortedOutputs[virtualRow.index];
                            if (!output) return null;

                            return (
                                <div
                                    key={virtualRow.key}
                                    className="gallery-row list"
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: `${virtualRow.size}px`,
                                        transform: `translateY(${virtualRow.start}px)`,
                                    }}
                                >
                                    {renderOutputCard(output, virtualRow.index)}
                                </div>
                            );
                        }
                    })}
                </div>
            </div>

            {/* Lightbox */}
            <AnimatePresence>
                {selectedOutput && (
                    <motion.div
                        className="lightbox"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedOutput(null)}
                    >
                        <button className="lightbox-close" onClick={() => setSelectedOutput(null)}>
                            <X />
                        </button>

                        <motion.div
                            className="lightbox-content"
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {selectedOutput.thumbnailUrl && (
                                <img src={selectedOutput.thumbnailUrl} alt="Output preview" />
                            )}

                            <div className="lightbox-info">
                                <StarRating rating={selectedOutput.rating || 0} outputId={selectedOutput.id} />
                                <span className="lightbox-date">
                                    Created {new Date(selectedOutput.createdAt).toLocaleString()}
                                </span>
                                <div className="lightbox-actions">
                                    <button
                                        className={`lb-btn ${selectedOutput.isPinned ? 'pinned' : ''}`}
                                        onClick={() => handlePin(selectedOutput.id)}
                                    >
                                        <Pin />
                                        <span>{selectedOutput.isPinned ? 'Unpin' : 'Pin'}</span>
                                    </button>
                                    <button className="lb-btn" onClick={() => handleDownload(selectedOutput)}>
                                        <Download />
                                        <span>Download</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default OutputGallery;
