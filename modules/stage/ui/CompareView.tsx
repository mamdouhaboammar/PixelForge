/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Compare View Component
 * Side-by-side or slider comparison of before/after outputs
 */

import React, { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Maximize2, Minimize2, ArrowLeftRight, Layers } from 'lucide-react';
import { StageOutput } from '../core/types';
import { Language } from '../../../types';
import './CompareView.css';
import { useSliderInteraction } from '../interaction';

interface CompareViewProps {
    beforeOutput: StageOutput;
    afterOutput: StageOutput;
    beforeImageUrl: string;
    afterImageUrl: string;
    language: Language;
    onClose?: () => void;
}

type CompareMode = 'slider' | 'sideBySide' | 'overlay';

export const CompareView: React.FC<CompareViewProps> = ({
    beforeOutput,
    afterOutput,
    beforeImageUrl,
    afterImageUrl,
    language,
    onClose
}) => {
    const [mode, setMode] = useState<CompareMode>('slider');
    const [overlayOpacity, setOverlayOpacity] = useState(50);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const isEn = language === 'en';

    // Use standardized slider interaction
    // No commit action needed as this is purely ephemeral view state
    const { currentValue: sliderPosition, handleStart } = useSliderInteraction(50, () => { });

    return (
        <div className={`compare-view ${isFullscreen ? 'compare-view--fullscreen' : ''}`}>
            {/* Controls */}
            <div className="compare-view__controls">
                <div className="compare-view__mode-buttons">
                    <button
                        onClick={() => setMode('slider')}
                        className={`compare-view__mode-btn ${mode === 'slider' ? 'compare-view__mode-btn--active' : ''}`}
                        title={isEn ? 'Slider' : 'منزلق'}
                    >
                        <ArrowLeftRight size={16} />
                    </button>
                    <button
                        onClick={() => setMode('sideBySide')}
                        className={`compare-view__mode-btn ${mode === 'sideBySide' ? 'compare-view__mode-btn--active' : ''}`}
                        title={isEn ? 'Side by Side' : 'جنبًا إلى جنب'}
                    >
                        <Layers size={16} />
                    </button>
                    <button
                        onClick={() => setMode('overlay')}
                        className={`compare-view__mode-btn ${mode === 'overlay' ? 'compare-view__mode-btn--active' : ''}`}
                        title={isEn ? 'Overlay' : 'تراكب'}
                    >
                        <Layers size={16} style={{ transform: 'rotate(90deg)' }} />
                    </button>
                </div>

                {mode === 'overlay' && (
                    <div className="compare-view__opacity-slider">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={overlayOpacity}
                            onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                        />
                    </div>
                )}

                <button
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="compare-view__fullscreen-btn"
                >
                    {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                </button>
            </div>

            {/* Compare Container */}
            <div
                ref={containerRef}
                className="compare-view__container"
                onMouseDown={mode === 'slider' ? handleStart : undefined}
            >
                {mode === 'slider' && (
                    <>
                        {/* After Image (full) */}
                        <div className="compare-view__image compare-view__image--after">
                            <img src={afterImageUrl} alt={isEn ? 'After' : 'بعد'} draggable={false} />
                            <span className="compare-view__label compare-view__label--after">
                                {isEn ? 'After' : 'بعد'}
                            </span>
                        </div>

                        {/* Before Image (clipped) */}
                        <div
                            className="compare-view__image compare-view__image--before"
                            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                        >
                            <img src={beforeImageUrl} alt={isEn ? 'Before' : 'قبل'} draggable={false} />
                            <span className="compare-view__label compare-view__label--before">
                                {isEn ? 'Before' : 'قبل'}
                            </span>
                        </div>

                        {/* Slider Handle */}
                        <div
                            className="compare-view__slider"
                            style={{ left: `${sliderPosition}%` }}
                        >
                            <div className="compare-view__slider-handle">
                                <ArrowLeftRight size={16} />
                            </div>
                        </div>
                    </>
                )}

                {mode === 'sideBySide' && (
                    <div className="compare-view__side-by-side">
                        <div className="compare-view__panel">
                            <img src={beforeImageUrl} alt={isEn ? 'Before' : 'قبل'} />
                            <span className="compare-view__label">{isEn ? 'Before' : 'قبل'}</span>
                        </div>
                        <div className="compare-view__panel">
                            <img src={afterImageUrl} alt={isEn ? 'After' : 'بعد'} />
                            <span className="compare-view__label">{isEn ? 'After' : 'بعد'}</span>
                        </div>
                    </div>
                )}

                {mode === 'overlay' && (
                    <div className="compare-view__overlay">
                        <img
                            src={beforeImageUrl}
                            alt={isEn ? 'Before' : 'قبل'}
                            className="compare-view__overlay-before"
                        />
                        <img
                            src={afterImageUrl}
                            alt={isEn ? 'After' : 'بعد'}
                            className="compare-view__overlay-after"
                            style={{ opacity: overlayOpacity / 100 }}
                        />
                    </div>
                )}
            </div>

            {/* Output Info */}
            <div className="compare-view__info">
                <div className="compare-view__info-item">
                    <span className="compare-view__info-label">{isEn ? 'Before' : 'قبل'}:</span>
                    <span className="compare-view__info-date">
                        {new Date(beforeOutput.createdAt).toLocaleDateString()}
                    </span>
                </div>
                <div className="compare-view__info-item">
                    <span className="compare-view__info-label">{isEn ? 'After' : 'بعد'}:</span>
                    <span className="compare-view__info-date">
                        {new Date(afterOutput.createdAt).toLocaleDateString()}
                    </span>
                </div>
            </div>
        </div>
    );
};
