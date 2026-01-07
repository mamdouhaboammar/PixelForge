/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module EnhanceWorkspace
 * @responsibility Provide the UI layout for the Enhancer tool
 * @owner LegacyRefactorTeam
 * @includes EnhancerControls, ComparisonSlider, ToolHeader, AssistantPanel
 */

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Download } from 'lucide-react';
import { Language, ToolConfig } from '../../../types';
import { useEnhanceController } from '../hooks/useEnhanceController';
import { Button, PrimaryActionButton } from '../../../ui/components';
import { ToolHeader } from '../../../ui/components/ToolHeader';
import { AssistantPanel } from '../../../components/AssistantPanel';
import { UploadZone } from '../../../components/UploadZone';
import { EnhancerControls } from '../../../components/EnhancerControls';
import { ComparisonSlider } from '../../../components/ComparisonSlider';
import { RecentHistory } from '../../../components/RecentHistory';
import { UI_TEXT } from '../../../constants';

interface EnhanceWorkspaceProps {
    tool: ToolConfig;
    language: Language;
    onBack: () => void;
    onSaveHistory: (original: string | undefined, generated: string) => void;
}

export const EnhanceWorkspace: React.FC<EnhanceWorkspaceProps> = ({ tool, language, onBack, onSaveHistory }) => {
    const controller = useEnhanceController(tool, onSaveHistory);
    const {
        originalImage, resultImage, loading, error, settings, updateSettings, analysis,
        handleUpload, handleProcess, handleCancel,
        loadFromHistory, setOriginalImage, setResultImage
    } = controller;

    const [showAssistant, setShowAssistant] = useState(false);
    const text = UI_TEXT[language] || UI_TEXT['en'];
    const isEn = language === 'en';

    // CSS Filter Preview
    const previewFilter = useMemo(() => {
        const { exposure, contrast, saturation } = settings as any; // Adapt based on actual settings shape
        const brightness = 1 + (exposure / 200);
        const contrastVal = 1 + (contrast / 200);
        const saturateVal = 1 + (saturation / 100);
        return `brightness(${brightness}) contrast(${contrastVal}) saturate(${saturateVal})`;
    }, [settings]);

    const handleDownload = async () => {
        if (!resultImage) return;
        const link = document.createElement('a');
        link.href = resultImage;
        link.download = `pixelforge-enhance-${Date.now()}.png`;
        link.click();
    };

    return (
        <div className="relative max-w-7xl mx-auto px-4 py-6">
            <ToolHeader
                title={isEn ? tool.nameEn : tool.nameAr}
                language={language}
                onBack={onBack}
                showAssistant={showAssistant}
                onToggleAssistant={() => setShowAssistant(!showAssistant)}
            />

            <div className="flex gap-8 relative">
                <div className={`flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 transition-all duration-300 ${showAssistant ? 'lg:pr-4' : ''}`}>
                    {/* CONTROLS */}
                    <div className="lg:col-span-4 space-y-6">
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-surface p-6 rounded-3xl shadow-sm border border-gray-100 relative z-20">
                            <EnhancerControls
                                settings={settings}
                                onChange={updateSettings}
                                language={language}
                                analysis={analysis}
                                isAnalyzing={loading}
                            />
                        </motion.div>

                        <div className="bg-surface p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4 sticky top-24 z-30">
                            {originalImage && (
                                <PrimaryActionButton
                                    onClick={handleProcess}
                                    isLoading={loading}
                                    className="w-full py-4 text-lg"
                                >
                                    {isEn ? 'Enhance Image' : 'تحسين الصورة'}
                                </PrimaryActionButton>
                            )}

                            {resultImage && (
                                <Button onClick={handleDownload} variant="primary" className="w-full">
                                    <Download size={18} />
                                    {text.download}
                                </Button>
                            )}

                            {error && (
                                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* WORKSPACE */}
                    <div className="lg:col-span-8 relative z-10">
                        <AnimatePresence mode="wait">
                            <motion.div key="standard-view" className="space-y-6">
                                {!originalImage && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-surface p-12 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col justify-center min-h-[500px]">
                                        <UploadZone onFileSelect={(b64) => handleUpload(b64)} text={{ title: text.uploadTitle, desc: text.uploadDesc }} />
                                        <RecentHistory toolId={tool.id} onSelect={loadFromHistory} />
                                    </motion.div>
                                )}

                                {originalImage && !resultImage && !loading && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative rounded-[2rem] overflow-hidden shadow-lg border border-gray-100 bg-gray-50 min-h-[500px] flex items-center justify-center group">
                                        <img
                                            src={originalImage}
                                            alt="Original"
                                            className="max-w-full max-h-[700px] object-contain shadow-2xl transition-all duration-300"
                                            style={{ filter: previewFilter }}
                                        />
                                        <button onClick={() => setOriginalImage(null)} className="absolute top-6 right-6 p-3 bg-white/90 rounded-full hover:bg-white text-gray-700 shadow-xl backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 z-10">
                                            <RotateCcw size={20} />
                                        </button>
                                    </motion.div>
                                )}

                                {loading && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[500px] flex flex-col items-center justify-center bg-surface rounded-[2rem] shadow-sm border border-gray-100">
                                        <div className="relative">
                                            <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                                        </div>
                                        <div className="text-center mt-6 space-y-2">
                                            <p className="text-text-main font-bold animate-pulse text-lg">{text.processing}</p>
                                        </div>
                                    </motion.div>
                                )}

                                {resultImage && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                        <div className="bg-white p-2 rounded-[2rem] shadow-sm border border-gray-100">
                                            <ComparisonSlider original={originalImage!} generated={resultImage} />
                                        </div>
                                        <div className="flex justify-center">
                                            <Button variant="ghost" onClick={() => { setResultImage(null); setOriginalImage(null); }}>Start New Session</Button>
                                        </div>
                                    </motion.div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Assistant Sidebar */}
                    <AnimatePresence>
                        {showAssistant && (
                            <motion.div
                                initial={{ width: 0, opacity: 0, x: 20 }}
                                animate={{ width: 380, opacity: 1, x: 0 }}
                                exit={{ width: 0, opacity: 0, x: 20 }}
                                className="fixed right-0 top-16 bottom-0 z-40 lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)] lg:w-96 shadow-2xl lg:shadow-none bg-white lg:bg-transparent"
                            >
                                <AssistantPanel
                                    toolId={tool.id}
                                    language={language}
                                    image={originalImage || undefined}
                                    settings={settings}
                                    analysis={analysis}
                                    onClose={() => setShowAssistant(false)}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};
