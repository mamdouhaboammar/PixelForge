/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 * 
 * ColorPaletteSection - Color mode and palette selector for IconSmith
 * Supports: Monochrome, Custom Colors (up to 3), AI-picked Colors
 */

import React from 'react';
import { Palette, Sparkles, CircleOff, Plus, X } from 'lucide-react';
import { Tooltip } from '../../../../ui/components';
import type { ColorMode } from '../../types';

interface ColorPaletteSectionProps {
    colorMode: ColorMode;
    colorPalette: string[];
    onColorModeChange: (mode: ColorMode) => void;
    onColorPaletteChange: (colors: string[]) => void;
}

const COLOR_MODES: { value: ColorMode; label: string; icon: React.ReactNode; tooltip: string }[] = [
    { value: 'monochrome', label: 'B/W', icon: <CircleOff className="w-3.5 h-3.5" />, tooltip: 'Black and white monochrome icon' },
    { value: 'user-palette', label: 'Custom', icon: <Palette className="w-3.5 h-3.5" />, tooltip: 'Choose your own colors (up to 3)' },
    { value: 'ai-palette', label: 'AI Pick', icon: <Sparkles className="w-3.5 h-3.5" />, tooltip: 'AI selects harmonious colors' },
];

const DEFAULT_COLORS = ['#3B82F6', '#10B981', '#F59E0B'];

export function ColorPaletteSection({
    colorMode,
    colorPalette,
    onColorModeChange,
    onColorPaletteChange,
}: ColorPaletteSectionProps) {
    const handleAddColor = () => {
        if (colorPalette.length < 3) {
            const nextColor = DEFAULT_COLORS[colorPalette.length] || '#6366F1';
            onColorPaletteChange([...colorPalette, nextColor]);
        }
    };

    const handleRemoveColor = (index: number) => {
        const newPalette = colorPalette.filter((_, i) => i !== index);
        onColorPaletteChange(newPalette);
    };

    const handleColorChange = (index: number, color: string) => {
        const newPalette = [...colorPalette];
        newPalette[index] = color;
        onColorPaletteChange(newPalette);
    };

    return (
        <div className="space-y-3">
            {/* Label */}
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Colors
            </label>

            {/* Color Mode Selector */}
            <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
                {COLOR_MODES.map((mode) => (
                    <Tooltip key={mode.value} content={mode.tooltip} placement="bottom">
                        <button
                            type="button"
                            onClick={() => onColorModeChange(mode.value)}
                            className={`
                flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium
                transition-all duration-150
                ${colorMode === mode.value
                                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                                }
              `}
                        >
                            {mode.icon}
                            <span>{mode.label}</span>
                        </button>
                    </Tooltip>
                ))}
            </div>

            {/* Color Palette Picker (visible only in user-palette mode) */}
            {colorMode === 'user-palette' && (
                <div className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg animate-in fade-in slide-in-from-top-1 duration-150">
                    {/* Color Inputs */}
                    {colorPalette.map((color, index) => (
                        <div key={index} className="relative group">
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => handleColorChange(index, e.target.value)}
                                className="w-10 h-10 rounded-lg cursor-pointer border-2 border-slate-200 dark:border-slate-600 p-0 bg-transparent hover:border-blue-400 transition-colors"
                                style={{ backgroundColor: color }}
                            />
                            {/* Remove button */}
                            <button
                                type="button"
                                onClick={() => handleRemoveColor(index)}
                                className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-sm"
                            >
                                <X className="w-2.5 h-2.5" />
                            </button>
                        </div>
                    ))}

                    {/* Add Color Button */}
                    {colorPalette.length < 3 && (
                        <Tooltip content="Add color (max 3)" placement="bottom">
                            <button
                                type="button"
                                onClick={handleAddColor}
                                className="w-10 h-10 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-400 transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </Tooltip>
                    )}

                    {/* Palette Preview */}
                    {colorPalette.length > 0 && (
                        <div className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-400">
                            <span>{colorPalette.length}/3</span>
                        </div>
                    )}
                </div>
            )}

            {/* AI Palette Info (visible only in ai-palette mode) */}
            {colorMode === 'ai-palette' && (
                <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-100 dark:border-purple-800/30 animate-in fade-in slide-in-from-top-1 duration-150">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    <span className="text-xs text-purple-700 dark:text-purple-300">
                        AI will pick harmonious colors based on your icon concept
                    </span>
                </div>
            )}
        </div>
    );
}