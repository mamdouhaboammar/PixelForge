
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 */

import React from 'react';
import { useIconsmithStore } from '../store/iconsmith.store';
import type { IconStyle, IconSize, StrokeWeight, CornerRadius, DetailLevel, Tone } from '../types';

export function AdvancedControls() {
    const { settings, setSettings } = useIconsmithStore();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-700 animate-in slide-in-from-top-2 duration-200">

            {/* SECTION 1: Base Properties */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Base Style</h4>

                {/* Style */}
                <div className="grid grid-cols-3 gap-2">
                    {['minimal', 'outline', 'filled', 'duotone', 'material', 'ios'].map((style) => (
                        <button
                            key={style}
                            type="button"
                            onClick={() => setSettings({ style: style as IconStyle })}
                            className={`px-2 py-2 text-xs font-medium rounded-md border capitalize transition-all ${settings.style === style
                                    ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                                }`}
                        >
                            {style}
                        </button>
                    ))}
                </div>

                {/* Size */}
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Canvas Size</label>
                    <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 space-x-1">
                        {['16x16', '24x24', '32x32', '48x48', '64x64'].map((size) => (
                            <button
                                key={size}
                                type="button"
                                onClick={() => setSettings({ size: size as IconSize })}
                                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${settings.size === size
                                        ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                                    }`}
                            >
                                {size.split('x')[0]}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* SECTION 2: Refinements */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Refinements</h4>

                <div className="grid grid-cols-2 gap-4">
                    {/* Stroke Weight */}
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-2">Stroke Weight</label>
                        <div className="flex flex-col gap-1">
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                    type="radio"
                                    name="stroke"
                                    checked={settings.strokeWeight === 'thin'}
                                    onChange={() => setSettings({ strokeWeight: 'thin' })}
                                    className="text-blue-600"
                                />
                                Thin (1px)
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                    type="radio"
                                    name="stroke"
                                    checked={settings.strokeWeight === 'regular' || !settings.strokeWeight}
                                    onChange={() => setSettings({ strokeWeight: 'regular' })}
                                    className="text-blue-600"
                                />
                                Regular (2px)
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                    type="radio"
                                    name="stroke"
                                    checked={settings.strokeWeight === 'bold'}
                                    onChange={() => setSettings({ strokeWeight: 'bold' })}
                                    className="text-blue-600"
                                />
                                Bold (3px+)
                            </label>
                        </div>
                    </div>

                    {/* Corner Radius */}
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-2">Corner Radius</label>
                        <div className="flex flex-col gap-1">
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                    type="radio"
                                    name="corner"
                                    checked={settings.cornerRadius === 'sharp'}
                                    onChange={() => setSettings({ cornerRadius: 'sharp' })}
                                    className="text-blue-600"
                                />
                                Sharp
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                    type="radio"
                                    name="corner"
                                    checked={settings.cornerRadius === 'rounded' || !settings.cornerRadius}
                                    onChange={() => setSettings({ cornerRadius: 'rounded' })}
                                    className="text-blue-600"
                                />
                                Rounded
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                                <input
                                    type="radio"
                                    name="corner"
                                    checked={settings.cornerRadius === 'pill'}
                                    onChange={() => setSettings({ cornerRadius: 'pill' })}
                                    className="text-blue-600"
                                />
                                Pill/Full
                            </label>
                        </div>
                    </div>
                </div>

                {/* Detail Level */}
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-2">Detail Level</label>
                    <div className="flex gap-2">
                        {(['minimal', 'balanced', 'detailed'] as DetailLevel[]).map((level) => (
                            <button
                                key={level}
                                type="button"
                                onClick={() => setSettings({ detailLevel: level })}
                                className={`flex-1 px-3 py-2 text-xs rounded-md border transition-all ${
                                    settings.detailLevel === level
                                        ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                                }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tone */}
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-2">Tone</label>
                    <div className="flex gap-2">
                        {(['neutral', 'friendly', 'serious', 'technical'] as Tone[]).map((tone) => (
                            <button
                                key={tone}
                                type="button"
                                onClick={() => setSettings({ tone })}
                                className={`flex-1 px-3 py-2 text-xs rounded-md border transition-all ${
                                    settings.tone === tone
                                        ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                                }`}
                            >
                                {tone}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Primary Color */}
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    <input
                        type="color"
                        value={settings.primaryColor || '#000000'}
                        onChange={(e) => setSettings({ primaryColor: e.target.value })}
                        className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                    />
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-slate-500">Primary Color</label>
                        <span className="text-xs font-mono text-slate-700 dark:text-slate-300">{settings.primaryColor || '#000000'}</span>
                    </div>
                    {settings.primaryColor && (
                        <button
                            type="button"
                            onClick={() => setSettings({ primaryColor: undefined })}
                            className="text-xs text-red-500 hover:underline px-2"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>

            {/* SECTION 3: Context */}
            <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Visual Metaphor / Context (Optional)
                </label>
                <input
                    type="text"
                    value={settings.visualMetaphor || ''}
                    onChange={(e) => setSettings({ visualMetaphor: e.target.value })}
                    placeholder="E.g., 'shield' or 'checkmark with document'. Helps clarify ambiguous intents."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Grid Size</label>
                        <input
                            type="number"
                            min={16}
                            max={64}
                            step={8}
                            value={settings.gridSize || 24}
                            onChange={(e) => setSettings({ gridSize: Number(e.target.value) })}
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Constraints (comma separated)</label>
                        <input
                            type="text"
                            value={settings.constraints || ''}
                            onChange={(e) => setSettings({ constraints: e.target.value })}
                            placeholder="e.g., avoid arrows, no lock, keep neutral"
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                </div>
            </div>

        </div>
    );
}
