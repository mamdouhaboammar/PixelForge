/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module MockupWorkspace
 * @responsibility Provide the UI layout for the Mockup tool
 * @owner LegacyRefactorTeam
 * @includes MockupController
 */

import React from 'react';
import { UploadZone } from '../../../components/UploadZone';
import { Button, InfoTooltip } from '../../../ui/components';
import { MOCKUP_PRESETS } from '../presets';
import { Box, Sun, Monitor, Star, ArrowRight, RefreshCcw, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { UI_TEXT, HELP_TEXT } from '../../../constants';
import { Language } from '../../../types';
import { useMockupController } from '../hooks/useMockupController';

interface Props {
    language: Language;
}

export const MockupWorkspace: React.FC<Props> = ({ language }) => {
    const isEn = language === 'en';
    const controller = useMockupController(language);
    const {
        inputDesign, setInputDesign,
        resultImage, isProcessing, status, realismScore,
        settings, setSettings, context,
        handleUpload, handleGenerate, handlePresetChange
    } = controller;

    return (
        <div className="flex gap-6 h-[calc(100vh-8rem)]">

            {/* Left Control Panel */}
            <div className="w-96 flex flex-col gap-6 overflow-y-auto pr-2 pb-10">
                {/* 1. Upload */}
                <div className="bg-surface p-5 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <Box size={18} className="text-blue-600" />
                        {isEn ? "Design Input" : "إدخال التصميم"}
                    </h3>
                    {inputDesign ? (
                        <div className="relative rounded-xl overflow-hidden border border-gray-200 h-40 group">
                            <img src={inputDesign} className="w-full h-full object-contain bg-gray-50" />
                            <button onClick={() => setInputDesign(null)} className="absolute top-2 right-2 bg-white p-1 rounded-full text-red-500 shadow-sm"><RefreshCcw size={14} /></button>
                        </div>
                    ) : (
                        <UploadZone onFileSelect={handleUpload} text={{ title: isEn ? "Upload Design" : "ارفع التصميم", desc: "Logo, Label, UI" }} />
                    )}
                </div>

                {/* 2. Presets */}
                <div className="bg-surface p-5 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <Monitor size={18} className="text-purple-600" />
                            {isEn ? "Target Object" : "الكائن المستهدف"}
                            <InfoTooltip text={HELP_TEXT[language].mockup_preset} />
                        </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {MOCKUP_PRESETS.map(p => (
                            <button
                                key={p.id}
                                onClick={() => handlePresetChange(p.id)}
                                className={`p-2 rounded-xl text-left border transition-all ${settings.presetId === p.id
                                    ? 'bg-purple-50 border-purple-200 ring-1 ring-purple-100'
                                    : 'bg-white border-gray-100 hover:border-purple-100'
                                    }`}
                            >
                                <div className="text-xs font-bold text-gray-800">{p.name}</div>
                                <div className="text-[10px] text-gray-500">{p.category}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* 3. Scene Context (Auto-Detected) */}
                {context && (
                    <div className="bg-blue-50/50 p-5 rounded-3xl border border-blue-100">
                        <h3 className="font-bold text-blue-900 mb-3 text-sm flex items-center gap-2">
                            <Star size={16} /> {isEn ? "AI Context Detected" : "السياق المكتشف"}
                        </h3>
                        <div className="space-y-2 text-xs text-blue-800">
                            <div className="flex justify-between"><span className="opacity-70">Surface:</span> <span className="font-semibold">{context.surface}</span></div>
                            <div className="flex justify-between"><span className="opacity-70">Light:</span> <span className="font-semibold">{context.lighting}</span></div>
                            <div className="flex justify-between"><span className="opacity-70">Angle:</span> <span className="font-semibold">{context.angle}</span></div>
                        </div>
                    </div>
                )}

                {/* 4. Controls */}
                <div className="bg-surface p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Sun size={18} className="text-amber-500" />
                        {isEn ? "Scene Control" : "تحكم المشهد"}
                    </h3>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Lighting Intensity</label>
                        <input type="range" className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-500" value={settings.lightingIntensity} onChange={(e) => setSettings({ ...settings, lightingIntensity: Number(e.target.value) })} />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">Custom Prompt</label>
                        <textarea
                            className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-100 outline-none"
                            placeholder={isEn ? "e.g., Add water droplets..." : "مثال: أضف قطرات ماء..."}
                            value={settings.customPrompt}
                            onChange={(e) => setSettings({ ...settings, customPrompt: e.target.value })}
                        />
                    </div>

                    <Button
                        onClick={handleGenerate}
                        isLoading={isProcessing}
                        disabled={!inputDesign}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-blue-500/20"
                    >
                        {isEn ? "Render Mockup" : "تصير الموكاب"}
                    </Button>
                </div>
            </div>

            {/* Center Canvas */}
            <div className="flex-1 bg-gray-50 rounded-[2.5rem] border border-gray-200 relative overflow-hidden flex items-center justify-center p-8">
                {isProcessing ? (
                    <div className="text-center space-y-3">
                        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
                        <p className="text-blue-600 font-medium animate-pulse">{status}</p>
                    </div>
                ) : resultImage ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative max-h-full">
                        <img src={resultImage} className="max-h-[70vh] rounded-xl shadow-2xl" />

                        {/* Realism Badge */}
                        {realismScore !== null && (
                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg flex items-center gap-2 border border-white/50">
                                <div className={`w-2 h-2 rounded-full ${realismScore > 8 ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                                <span className="text-xs font-bold text-gray-800">Realism: {realismScore}/10</span>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            <button className="bg-white text-gray-800 px-4 py-2 rounded-full shadow-lg font-bold text-sm flex items-center gap-2 hover:scale-105 transition-transform" onClick={() => {
                                const link = document.createElement('a');
                                link.href = resultImage;
                                link.download = `mockup-${Date.now()}.png`;
                                link.click();
                            }}>
                                <Download size={16} /> {isEn ? "Download" : "تحميل"}
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    <div className="text-center opacity-40">
                        <Box size={64} className="mx-auto mb-4 text-gray-400" />
                        <h2 className="text-2xl font-bold text-gray-300">{isEn ? "Mockup Studio" : "استوديو الموكاب"}</h2>
                        <p className="text-gray-400">{isEn ? "Upload a design to start" : "ارفع تصميم للبدء"}</p>
                    </div>
                )}
            </div>

        </div>
    );
};