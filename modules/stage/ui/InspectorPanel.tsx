/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronDown,
    ChevronUp,
    Settings2,
    Box,
    Sun,
    Camera,
    Layers,
    Sparkles,
    Wand2,
    Image as ImageIcon,
    Type,
    CircleDashed,
    Send,
    Plus,
    X
} from 'lucide-react';
import { Scene } from '../scene/SceneModel';
import { Language } from '../../../types';
import { stageOrchestrator } from '../core/StageOrchestrator';
import { PresetCatalogModal } from './PresetCatalogModal';
import { PresetObject } from '../objects/PresetObjects';

interface InspectorPanelProps {
    scene: Scene | null;
    language: Language;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({ scene, language }) => {
    const [activeAccordion, setActiveAccordion] = useState<string | null>('object');
    const [objectPrompt, setObjectPrompt] = useState('');
    const [isGeneratingObject, setIsGeneratingObject] = useState(false);
    const [showPresetCatalog, setShowPresetCatalog] = useState(false);
    const isEn = language === 'en';

    if (!scene) return null;

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            stageOrchestrator.uploadDesign({
                id: crypto.randomUUID(),
                type: 'logo',
                name: file.name,
                content,
                placement: {
                    x: 50,
                    y: 50,
                    scale: 100,
                    rotation: 0,
                    wrapMode: 'fit',
                    distortStrength: 0
                }
            });
        };
        reader.readAsDataURL(file);
    };

    const handlePromptSubmit = async () => {
        if (!objectPrompt.trim()) return;
        setIsGeneratingObject(true);
        try {
            await stageOrchestrator.setTargetObjectViaPrompt(objectPrompt);
            setObjectPrompt('');
        } catch (error) {
            console.error(error);
        } finally {
            setIsGeneratingObject(false);
        }
    };

    const handlePresetSelect = (preset: PresetObject) => {
        stageOrchestrator.updateScene(scene.id, {
            targetObject: preset.object,
            material: preset.material,
            lighting: preset.lighting,
            camera: preset.camera,
            environment: preset.environment
        });
        stageOrchestrator.refreshSuggestions();
    };

    const updateScene = (updates: Partial<Scene>) => {
        stageOrchestrator.updateScene(scene.id, updates);
    };

    return (
        <div className="h-full flex flex-col bg-white">
            {/* Header - 56px height (7 × 8pt) */}
            <div className="h-14 px-5 flex items-center justify-between border-b border-gray-100/80 bg-gradient-to-b from-white to-gray-50/30 sticky top-0 z-10">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm shadow-blue-500/20">
                        <Settings2 size={16} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-sm leading-tight">
                            {isEn ? "Inspector" : "الفحص"}
                        </h3>
                        <p className="text-[10px] text-gray-400 font-medium">
                            {isEn ? "Scene Settings" : "إعدادات المشهد"}
                        </p>
                    </div>
                </div>
                <StatusBadge status={scene.status} />
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto no-scrollbar">
                {/* AI Suggestions Bar - 8pt padding */}
                <AnimatePresence>
                    {scene.aiSuggestions.length > 0 && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mx-4 mt-4 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl border border-purple-100/50">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-xl bg-purple-500 flex items-center justify-center shrink-0 shadow-sm shadow-purple-500/20">
                                        <Sparkles size={14} className="text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider block mb-1">
                                            {isEn ? "AI Suggestion" : "اقتراح ذكي"}
                                        </span>
                                        <motion.p
                                            key={scene.aiSuggestions[0].id}
                                            initial={{ opacity: 0, y: 4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="text-[13px] font-medium text-purple-900 leading-relaxed"
                                        >
                                            {isEn ? scene.aiSuggestions[0].messageEn : scene.aiSuggestions[0].messageAr}
                                        </motion.p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Sections Container - 16px padding */}
                <div className="p-4 space-y-3">
                    {/* Target Object Section */}
                    <InspectorSection
                        id="object"
                        title={isEn ? "Target Object" : "المجسم المستهدف"}
                        icon={Box}
                        isOpen={activeAccordion === 'object'}
                        onToggle={() => setActiveAccordion(activeAccordion === 'object' ? null : 'object')}
                    >
                        <div className="space-y-4">
                            {/* Prompt Input - 48px height (6 × 8pt) */}
                            <div className="relative">
                                <input
                                    type="text"
                                    value={objectPrompt}
                                    onChange={(e) => setObjectPrompt(e.target.value)}
                                    placeholder={isEn ? "Describe an object..." : "صف المجسم..."}
                                    className="w-full h-12 pl-4 pr-12 bg-gray-50 border border-gray-200/80 rounded-xl text-[13px] text-gray-800 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 focus:bg-white outline-none transition-all"
                                    onKeyDown={(e) => e.key === 'Enter' && handlePromptSubmit()}
                                />
                                <button
                                    onClick={handlePromptSubmit}
                                    disabled={isGeneratingObject || !objectPrompt.trim()}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all shadow-sm shadow-blue-500/20"
                                >
                                    {isGeneratingObject ? <CircleDashed size={14} className="animate-spin" /> : <Send size={14} />}
                                </button>
                            </div>

                            {/* Divider */}
                            <div className="flex items-center gap-3">
                                <span className="h-px flex-1 bg-gray-100" />
                                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{isEn ? "OR" : "أو"}</span>
                                <span className="h-px flex-1 bg-gray-100" />
                            </div>

                            {/* Preset Catalog Button - 48px height */}
                            <button
                                onClick={() => setShowPresetCatalog(true)}
                                className="w-full h-12 flex items-center justify-center gap-2.5 bg-white border border-gray-200 rounded-xl text-[13px] font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 active:scale-[0.98] transition-all shadow-sm"
                            >
                                <Layers size={18} className="text-blue-500" />
                                {isEn ? "Browse Preset Catalog" : "تصفح الكتالوج"}
                            </button>

                            {/* Selected Object Card - 64px height (8 × 8pt) */}
                            {scene.targetObject && (
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="h-16 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100/50 flex items-center gap-3"
                                >
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100/50">
                                        <Box size={20} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[13px] font-bold text-blue-800 truncate">{scene.targetObject.name}</p>
                                        <p className="text-[10px] text-blue-500 font-semibold uppercase tracking-wide">{scene.targetObject.category}</p>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </InspectorSection>

                    {/* Design Input Section */}
                    <InspectorSection
                        id="design"
                        title={isEn ? "Design Input" : "عنصر التصميم"}
                        icon={ImageIcon}
                        isOpen={activeAccordion === 'design'}
                        onToggle={() => setActiveAccordion(activeAccordion === 'design' ? null : 'design')}
                    >
                        <div className="space-y-4">
                            {!scene.design ? (
                                /* Upload Zone - 104px height (13 × 8pt) */
                                <div className="relative group">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="h-[104px] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400 group-hover:border-blue-300 group-hover:text-blue-500 group-hover:bg-blue-50/30 transition-all">
                                        <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center transition-all">
                                            <ImageIcon size={20} />
                                        </div>
                                        <span className="text-[13px] font-semibold">{isEn ? "Upload Design Asset" : "رفع عنصر التصميم"}</span>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300 bg-gray-50 px-2 py-0.5 rounded-md">PNG, JPG, SVG</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Uploaded Design Card - 64px height */}
                                    <div className="h-16 flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-100">
                                        <img
                                            src={scene.design.content}
                                            className="w-12 h-12 rounded-lg object-contain bg-white shadow-sm border border-gray-100"
                                            alt="Design preview"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[13px] font-semibold text-gray-800 truncate">{scene.design.name}</p>
                                            <p className="text-[10px] text-blue-500 font-bold uppercase">{scene.design.type}</p>
                                        </div>
                                        <button
                                            onClick={() => stageOrchestrator.uploadDesign(null as any)}
                                            className="w-8 h-8 hover:bg-white rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 transition-all"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>

                                    {/* Sliders */}
                                    <div className="space-y-4">
                                        <InspectorSlider
                                            label={isEn ? "Scale" : "المقياس"}
                                            value={scene.design.placement.scale + '%'}
                                            percent={scene.design.placement.scale}
                                            onChange={(v) => updateScene({ design: { ...scene.design!, placement: { ...scene.design!.placement, scale: v } } })}
                                        />
                                        <InspectorSlider
                                            label={isEn ? "Rotation" : "الدوران"}
                                            value={Math.round(scene.design.placement.rotation) + '°'}
                                            percent={(scene.design.placement.rotation / 360) * 100}
                                            onChange={(v) => updateScene({ design: { ...scene.design!, placement: { ...scene.design!.placement, rotation: (v / 100) * 360 } } })}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </InspectorSection>

                    {/* Scene Studio Section */}
                    <InspectorSection
                        id="scene"
                        title={isEn ? "Scene Studio" : "استوديو المشهد"}
                        icon={Sparkles}
                        isOpen={activeAccordion === 'scene'}
                        onToggle={() => setActiveAccordion(activeAccordion === 'scene' ? null : 'scene')}
                    >
                        <div className="space-y-5">
                            <InspectorSlider
                                label={isEn ? "Lighting Intensity" : "قوة الإضاءة"}
                                value={scene.lighting.intensity + '%'}
                                percent={scene.lighting.intensity}
                                onChange={(v) => updateScene({ lighting: { ...scene.lighting, intensity: v } })}
                            />

                            <div className="space-y-3">
                                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{isEn ? "Environment Mode" : "وضع البيئة"}</span>
                                <div className="grid grid-cols-2 gap-2">
                                    {['studio', 'lifestyle', 'outdoor', 'abstract'].map(env => (
                                        <button
                                            key={env}
                                            onClick={() => updateScene({ environment: { ...scene.environment, type: env as any } })}
                                            className={`h-10 rounded-xl text-[11px] font-bold uppercase tracking-wide transition-all ${scene.environment.type === env
                                                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-100'
                                                }`}
                                        >
                                            {env}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </InspectorSection>
                </div>
            </div>

            {/* Render Action Footer - 88px height (11 × 8pt) */}
            <div className="h-[88px] px-4 pb-4 pt-2 border-t border-gray-100 bg-gradient-to-t from-gray-50/80 to-white sticky bottom-0 z-10 flex items-end">
                <button
                    onClick={() => stageOrchestrator.renderScene(scene.id)}
                    disabled={scene.status === 'rendering'}
                    className="w-full h-14 bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 text-white rounded-2xl font-bold text-[15px] shadow-xl shadow-blue-500/25 hover:shadow-blue-500/35 hover:translate-y-[-1px] active:translate-y-0 active:shadow-lg disabled:opacity-50 disabled:hover:translate-y-0 transition-all flex items-center justify-center gap-3 group"
                >
                    {scene.status === 'rendering' ? (
                        <CircleDashed size={20} className="animate-spin" />
                    ) : (
                        <Wand2 size={20} className="group-hover:rotate-12 transition-transform" />
                    )}
                    {isEn ? "Compose Scene" : "تكوين المشهد"}
                </button>
            </div>

            {/* Preset Catalog Modal */}
            <PresetCatalogModal
                isOpen={showPresetCatalog}
                onClose={() => setShowPresetCatalog(false)}
                onSelect={handlePresetSelect}
                language={language}
            />
        </div>
    );
};

/* Status Badge Component */
const StatusBadge = ({ status }: { status: string }) => {
    const config = {
        draft: { bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400' },
        rendering: { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
        completed: { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
        failed: { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500' }
    }[status] || { bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400' };

    return (
        <div className={`h-7 px-2.5 rounded-lg ${config.bg} flex items-center gap-1.5`}>
            <div className={`w-1.5 h-1.5 rounded-full ${config.dot} ${status === 'rendering' ? 'animate-pulse' : ''}`} />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${config.text}`}>
                {status}
            </span>
        </div>
    );
};

/* Inspector Section Component - Improved spacing */
const InspectorSection = ({ id, title, icon: Icon, isOpen, onToggle, children }: any) => (
    <div className={`rounded-2xl border transition-all ${isOpen ? 'border-gray-200 bg-white shadow-sm' : 'border-gray-100 bg-gray-50/30'}`}>
        <button
            onClick={onToggle}
            className={`w-full h-14 px-4 flex items-center justify-between transition-colors rounded-2xl ${isOpen ? '' : 'hover:bg-gray-50'}`}
        >
            <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isOpen ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/20' : 'bg-gray-100 text-gray-400'
                    }`}>
                    <Icon size={18} />
                </div>
                <span className={`text-[13px] font-bold transition-colors ${isOpen ? 'text-gray-900' : 'text-gray-600'}`}>
                    {title}
                </span>
            </div>
            <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${isOpen ? 'bg-gray-100' : ''}`}>
                {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </div>
        </button>
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="overflow-hidden"
                >
                    <div className="px-4 pb-4">
                        {children}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
);

import { useSliderInteraction } from '../interaction';

/* Inspector Slider Component - Improved touch target */
const InspectorSlider = ({ label, value, percent, onChange }: { label: string, value: any, percent: number, onChange?: (val: number) => void }) => {
    const { currentValue, isActive, handleStart } = useSliderInteraction(percent, (val) => onChange?.(val));
    const displayPercent = isActive ? currentValue : percent;

    return (
        <div className="space-y-2.5">
            <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{label}</span>
                <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md min-w-[48px] text-center">
                    {/* Visual feedback for slider value changes could be added here if we passed a formatter */}
                    {value}
                </span>
            </div>
            <div
                className="h-2 bg-gray-100 rounded-full relative overflow-hidden cursor-pointer group"
                onMouseDown={handleStart}
            >
                <motion.div
                    className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                    initial={false}
                    animate={{ width: `${displayPercent}%` }}
                    transition={{ duration: isActive ? 0 : 0.15 }} // Instant update when dragging
                />
                <div
                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md border-2 border-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ left: `calc(${displayPercent}% - 8px)` }}
                />
            </div>
        </div>
    );
};
