/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useRef } from 'react';
import { Info, ChevronDown, Image as ImageIcon, X, Sparkles } from 'lucide-react';
import { useIconsmithStore } from '../store/iconsmith.store';
import { SegmentedControl } from './components/SegmentedControl';
import { ColorPaletteSection } from './components/ColorPaletteSection';
import { Tooltip } from '../../../ui/components'; // Direct import from global UI
import type { IconStyle, IconSize, StrokeWeight, CornerRadius, DetailLevel, Tone } from '../types';

const TOOLTIPS = {
    style: {
        minimal: 'Clean, simple shapes with essential details only',
        outline: 'Line-based icons with consistent stroke width',
        filled: 'Solid shapes with no outlines',
        duotone: 'Two-tone colors for depth and contrast',
        material: 'Google Material Design style',
        ios: 'Apple SF Symbols style',
    },
    size: {
        '16x16': 'Smallest size, best for toolbars',
        '24x24': 'Standard UI icon size',
        '32x32': 'Medium size for cards/lists',
        '48x48': 'Large icons for feature highlights',
        '64x64': 'Extra large for hero sections',
    },
    stroke: {
        thin: '1px stroke weight - delicate look',
        regular: '2px stroke weight - balanced',
        bold: '3px+ stroke weight - strong presence',
    },
    corner: {
        sharp: 'No corner rounding - geometric',
        rounded: 'Soft rounded corners - friendly',
        pill: 'Fully rounded corners - modern',
    },
    detail: {
        minimal: 'Simplified shapes, fewer elements',
        balanced: 'Standard level of detail',
        detailed: 'Rich details and complexity',
    },
    tone: {
        neutral: 'No specific mood',
        friendly: 'Warm and approachable',
        serious: 'Professional and formal',
        technical: 'Technical and precise',
    },
};

export function ControlPanel() {
    const { settings, setSettings } = useIconsmithStore();
    const [showContext, setShowContext] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleStyleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSettings({ styleReference: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const styleOptions: { value: IconStyle; label: string; tooltip: string }[] = [
        { value: 'minimal', label: 'Minimal', tooltip: TOOLTIPS.style.minimal },
        { value: 'outline', label: 'Outline', tooltip: TOOLTIPS.style.outline },
        { value: 'filled', label: 'Filled', tooltip: TOOLTIPS.style.filled },
        { value: 'duotone', label: 'Duotone', tooltip: TOOLTIPS.style.duotone },
        { value: 'material', label: 'Material', tooltip: TOOLTIPS.style.material },
        { value: 'ios', label: 'iOS', tooltip: TOOLTIPS.style.ios },
    ];

    const sizeOptions: { value: IconSize; label: string; tooltip: string }[] = [
        { value: '16x16', label: '16', tooltip: TOOLTIPS.size['16x16'] },
        { value: '24x24', label: '24', tooltip: TOOLTIPS.size['24x24'] },
        { value: '32x32', label: '32', tooltip: TOOLTIPS.size['32x32'] },
        { value: '48x48', label: '48', tooltip: TOOLTIPS.size['48x48'] },
        { value: '64x64', label: '64', tooltip: TOOLTIPS.size['64x64'] },
    ];

    const strokeOptions: { value: StrokeWeight; label: string; tooltip: string }[] = [
        { value: 'thin', label: 'Thin', tooltip: TOOLTIPS.stroke.thin },
        { value: 'regular', label: 'Regular', tooltip: TOOLTIPS.stroke.regular },
        { value: 'bold', label: 'Bold', tooltip: TOOLTIPS.stroke.bold },
    ];

    const cornerOptions: { value: CornerRadius; label: string; tooltip: string }[] = [
        { value: 'sharp', label: 'Sharp', tooltip: TOOLTIPS.corner.sharp },
        { value: 'rounded', label: 'Rounded', tooltip: TOOLTIPS.corner.rounded },
        { value: 'pill', label: 'Pill', tooltip: TOOLTIPS.corner.pill },
    ];

    const detailOptions: { value: DetailLevel; label: string; tooltip: string }[] = [
        { value: 'minimal', label: 'Minimal', tooltip: TOOLTIPS.detail.minimal },
        { value: 'balanced', label: 'Balanced', tooltip: TOOLTIPS.detail.balanced },
        { value: 'detailed', label: 'Detailed', tooltip: TOOLTIPS.detail.detailed },
    ];

    const toneOptions: { value: Tone; label: string; tooltip: string }[] = [
        { value: 'neutral', label: 'Neutral', tooltip: TOOLTIPS.tone.neutral },
        { value: 'friendly', label: 'Friendly', tooltip: TOOLTIPS.tone.friendly },
        { value: 'serious', label: 'Serious', tooltip: TOOLTIPS.tone.serious },
        { value: 'technical', label: 'Technical', tooltip: TOOLTIPS.tone.technical },
    ];

    return (
        <div className="space-y-4">
            {/* Style Mimicry Slot */}
            <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Style Reference (Image-to-Icon)
                </label>
                {!settings.styleReference ? (
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-blue-400 transition-all text-slate-400"
                    >
                        <ImageIcon className="w-6 h-6" />
                        <span className="text-xs font-medium">Upload an icon to match its style</span>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleStyleUpload} />
                    </button>
                ) : (
                    <div className="relative group aspect-video bg-slate-50 dark:bg-slate-900 rounded-xl border border-blue-200 dark:border-blue-900 overflow-hidden shadow-sm">
                        <img src={settings.styleReference} alt="Style reference" className="w-full h-full object-contain" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                           <button onClick={() => setSettings({ styleReference: undefined })} className="p-2 bg-red-500 text-white rounded-full shadow-lg">
                               <X className="w-4 h-4" />
                           </button>
                        </div>
                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-md flex items-center gap-1 shadow-md">
                            <Sparkles className="w-2.5 h-2.5" />
                            STYLE MATCH ACTIVE
                        </div>
                    </div>
                )}
            </div>

            {/* Row 1: Style */}
            <SegmentedControl
                label="Style Override"
                options={styleOptions}
                value={settings.style}
                onChange={(style) => setSettings({ style })}
                columns={6}
            />

            {/* Row 2: Size */}
            <SegmentedControl
                label="Size"
                options={sizeOptions}
                value={settings.size}
                onChange={(size) => setSettings({ size })}
                columns={5}
            />

            {/* Row 3: Colors */}
            <ColorPaletteSection
                colorMode={settings.colorMode || 'monochrome'}
                colorPalette={settings.colorPalette || []}
                onColorModeChange={(colorMode) => setSettings({ colorMode })}
                onColorPaletteChange={(colorPalette) => setSettings({ colorPalette })}
            />

            {/* Row 3: Stroke + Corner */}
            <div className="grid grid-cols-2 gap-3">
                <SegmentedControl
                    label="Stroke"
                    options={strokeOptions}
                    value={settings.strokeWeight || 'regular'}
                    onChange={(strokeWeight) => setSettings({ strokeWeight })}
                />
                <SegmentedControl
                    label="Corner"
                    options={cornerOptions}
                    value={settings.cornerRadius || 'rounded'}
                    onChange={(cornerRadius) => setSettings({ cornerRadius })}
                />
            </div>

            {/* Row 4: Detail + Tone */}
            <div className="grid grid-cols-2 gap-3">
                <SegmentedControl
                    label="Detail"
                    options={detailOptions}
                    value={settings.detailLevel || 'balanced'}
                    onChange={(detailLevel) => setSettings({ detailLevel })}
                />
                <SegmentedControl
                    label="Tone"
                    options={toneOptions}
                    value={settings.tone || 'neutral'}
                    onChange={(tone) => setSettings({ tone })}
                    columns={4}
                />
            </div>

            {/* Row 5: Context (collapsible) */}
            <div className="border-t border-slate-200 dark:border-slate-700/50 pt-3">
                <button
                    type="button"
                    onClick={() => setShowContext(!showContext)}
                    className="flex items-center gap-2 text-[11px] font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors w-full"
                >
                    <Info className="w-3.5 h-3.5" />
                    <span>Additional Context</span>
                    <ChevronDown className={`w-3 h-3 ml-auto transition-transform ${showContext ? 'rotate-180' : ''}`} />
                </button>

                {showContext && (
                    <div className="mt-2 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
                        <input
                            type="text"
                            value={settings.visualMetaphor || ''}
                            onChange={(e) => setSettings({ visualMetaphor: e.target.value })}
                            placeholder="Visual metaphor (e.g., 'shield', 'checkmark')"
                            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                        <input
                            type="text"
                            value={settings.constraints || ''}
                            onChange={(e) => setSettings({ constraints: e.target.value })}
                            placeholder="Constraints (e.g., 'no arrows', 'simple shapes')"
                            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
