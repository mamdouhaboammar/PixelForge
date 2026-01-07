/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useRef } from 'react';
import { GenerateSettings, Language, CreativeMode } from '../types';
import { Palette, Lightbulb, Layout, Image as ImageIcon, X, Wand2, Monitor, Layers, Sparkles, User, Aperture, Camera, FlaskConical, Plus } from 'lucide-react';
import { Button, InfoTooltip } from '../ui/components';
import { HELP_TEXT } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface PromptBuilderProps {
    settings: GenerateSettings;
    onChange: (settings: GenerateSettings) => void;
    onOptimize: () => void;
    isOptimizing: boolean;
    language: Language;
}

const STYLE_PRESETS = [
    { id: 'none', labelEn: 'None', labelAr: 'بدون' },
    { id: 'cinematic', labelEn: 'Cinematic', labelAr: 'سينمائي' },
    { id: 'photorealistic', labelEn: 'Photorealistic', labelAr: 'واقعي' },
    { id: '3d-model', labelEn: '3D Model', labelAr: 'نموذج ثلاثي الأبعاد' },
    { id: 'anime', labelEn: 'Anime', labelAr: 'أنيمي' },
    { id: 'digital-art', labelEn: 'Digital Art', labelAr: 'فن رقمي' },
    { id: 'neon-punk', labelEn: 'Neon Punk', labelAr: 'نيون بانك' },
    { id: 'pixel-art', labelEn: 'Pixel Art', labelAr: 'فن البكسل' },
    { id: 'minimalist', labelEn: 'Minimalist', labelAr: 'تبسيطي' },
    { id: 'watercolor', labelEn: 'Watercolor', labelAr: 'ألوان مائية' },
];

export const PromptBuilder: React.FC<PromptBuilderProps> = ({ settings, onChange, onOptimize, isOptimizing, language }) => {
    const isEn = language === 'en';
    const help = HELP_TEXT[language];

    // Defensive defaults for mixLab to prevent undefined access
    const mixLab = settings.mixLab ?? {
        slots: [
            { id: '1', type: 'style' as const, image: null, weight: 50 },
            { id: '2', type: 'structure' as const, image: null, weight: 50 },
            { id: '3', type: 'content' as const, image: null, weight: 50 },
        ],
        blendMode: 'balanced' as const,
    };

    // Helpers
    const update = (key: keyof GenerateSettings, value: any) => onChange({ ...settings, [key]: value });

    const updateMixLab = (slotIndex: number, key: string, value: any) => {
        const currentMixLab = settings.mixLab ?? mixLab;
        const newSlots = [...currentMixLab.slots];
        newSlots[slotIndex] = { ...newSlots[slotIndex], [key]: value };
        onChange({
            ...settings,
            mixLab: { ...currentMixLab, slots: newSlots }
        });
    };

    const handleMixLabUpload = (slotIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updateMixLab(slotIndex, 'image', reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const Modes: { id: CreativeMode, icon: any, label: string, desc: string }[] = [
        { id: 'quick', icon: Sparkles, label: 'Quick', desc: 'Fast, balanced results' },
        { id: 'studio', icon: Monitor, label: 'Studio', desc: 'Design-focused control' },
        { id: 'director', icon: Aperture, label: 'Director', desc: 'Cinematic storytelling' },
    ];

    return (
        <div className="space-y-6">

            {/* 1. Creative Mode Selector (Top Bar) */}
            <div className="bg-gray-100 p-1 rounded-xl flex">
                {Modes.map((m) => {
                    const Icon = m.icon;
                    const isActive = settings.creativeMode === m.id;
                    return (
                        <button
                            key={m.id}
                            onClick={() => update('creativeMode', m.id)}
                            className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-lg transition-all ${isActive ? 'bg-white shadow-sm text-purple-600' : 'text-gray-500 hover:text-gray-700'
                                }`}
                            title={m.desc}
                        >
                            <div className="flex items-center gap-1.5">
                                <Icon size={14} />
                                <span className="text-xs font-bold">{m.label}</span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* 2. Prompt Intelligence Engine */}
            <div className="space-y-2 relative">
                <div className="flex justify-between items-end">
                    <label className="text-sm font-bold text-gray-800 flex items-center gap-2">
                        {isEn ? "Prompt Engine" : "محرك النصوص"}
                        <InfoTooltip text={help.prompt_engine} />
                    </label>
                    {settings.creativeMode !== 'quick' && (
                        <div className="flex items-center gap-2">
                            <InfoTooltip text={help.prompt_optimize} />
                            <button
                                onClick={onOptimize}
                                disabled={isOptimizing || !settings.prompt}
                                className="text-xs flex items-center gap-1 text-purple-600 font-bold hover:bg-purple-50 px-2 py-1 rounded-lg transition-colors disabled:opacity-50"
                            >
                                <Wand2 size={12} className={isOptimizing ? "animate-spin" : ""} />
                                {isEn ? (isOptimizing ? "Optimizing..." : "AI Enhance") : "تحسين ذكي"}
                            </button>
                        </div>
                    )}
                </div>

                <div className="relative group">
                    <textarea
                        className="w-full p-4 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none resize-none text-sm min-h-[100px] shadow-sm transition-all"
                        placeholder={isEn ? "Describe your vision..." : "صف خيالك..."}
                        value={settings.prompt}
                        onChange={(e) => update('prompt', e.target.value)}
                    />
                    {/* Optimization Diff View (Simplified) */}
                    {settings.optimizedPrompt && settings.optimizedPrompt !== settings.prompt && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-2 bg-gradient-to-r from-purple-50 to-blue-50 p-3 rounded-lg border border-purple-100"
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider flex items-center gap-1">
                                    <Sparkles size={10} /> AI Optimized Brief
                                </span>
                                <button onClick={() => update('optimizedPrompt', '')} className="text-gray-400 hover:text-red-500"><X size={12} /></button>
                            </div>
                            <p className="text-xs text-purple-900 italic leading-relaxed">"{settings.optimizedPrompt}"</p>
                            <div className="mt-2 flex justify-end">
                                <button
                                    onClick={() => { update('prompt', settings.optimizedPrompt); update('optimizedPrompt', ''); }}
                                    className="text-[10px] bg-white border border-purple-200 px-2 py-1 rounded shadow-sm text-purple-700 font-bold hover:bg-purple-100"
                                >
                                    Accept
                                </button>
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* 3. MixLab (Fusion 2.0) */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-purple-600">
                    <FlaskConical size={18} />
                    <h3 className="font-bold text-sm">{isEn ? "MixLab Fusion" : "مختبر الدمج"}</h3>
                    <InfoTooltip text={help.mixlab_fusion} className="text-purple-400" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                    {mixLab.slots.map((slot, idx) => (
                        <div key={slot.id} className="space-y-1">
                            <div className="relative aspect-square rounded-xl bg-gray-50 border border-gray-200 border-dashed hover:border-purple-300 transition-colors flex flex-col items-center justify-center overflow-hidden group">
                                {slot.image ? (
                                    <>
                                        <img src={slot.image} alt={slot.type} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                onClick={() => updateMixLab(idx, 'image', null)}
                                                className="p-1.5 bg-white rounded-full text-red-500 shadow-sm"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <input
                                            type="file"
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                            accept="image/*"
                                            onChange={(e) => handleMixLabUpload(idx, e)}
                                        />
                                        <Plus size={20} className="text-gray-300 mb-1" />
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">{slot.type}</span>
                                    </>
                                )}
                            </div>
                            {slot.image && (
                                <div className="flex items-center gap-1">
                                    <input
                                        type="range" min="0" max="100" value={slot.weight}
                                        onChange={(e) => updateMixLab(idx, 'weight', Number(e.target.value))}
                                        className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                        title="Influence Weight"
                                    />
                                    <InfoTooltip text={help.mixlab_weight} size={10} />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* 4. Studio Controls */}
            <div className="space-y-4">
                {/* Style & Aspect */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{isEn ? "Style" : "النمط"}</label>
                        <select
                            value={settings.stylePreset}
                            onChange={(e) => update('stylePreset', e.target.value)}
                            className="w-full p-2 rounded-lg border border-gray-200 text-xs bg-white focus:border-purple-400 outline-none"
                        >
                            {STYLE_PRESETS.map(s => <option key={s.id} value={s.id}>{isEn ? s.labelEn : s.labelAr}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{isEn ? "Aspect" : "الأبعاد"}</label>
                        <div className="flex gap-1">
                            {['1:1', '16:9', '9:16'].map(r => (
                                <button
                                    key={r}
                                    onClick={() => update('aspectRatio', r as any)}
                                    className={`flex-1 py-2 text-[10px] font-bold rounded-lg border ${settings.aspectRatio === r ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-500 border-gray-200'
                                        }`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Director Controls (Only in Studio/Director Mode) */}
                {settings.creativeMode !== 'quick' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 pt-2 border-t border-gray-100">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{isEn ? "Cinematography" : "التصوير السينمائي"}</label>
                            <input
                                type="text"
                                placeholder={isEn ? "Lighting (e.g., Golden Hour)" : "الإضاءة"}
                                value={settings.lighting}
                                onChange={(e) => update('lighting', e.target.value)}
                                className="w-full p-2 mb-2 rounded-lg border border-gray-200 text-xs bg-white"
                            />
                            <input
                                type="text"
                                placeholder={isEn ? "Mood (e.g., Melancholic)" : "المزاج"}
                                value={settings.mood}
                                onChange={(e) => update('mood', e.target.value)}
                                className="w-full p-2 rounded-lg border border-gray-200 text-xs bg-white"
                            />
                        </div>
                    </motion.div>
                )}
            </div>

        </div>
    );
};