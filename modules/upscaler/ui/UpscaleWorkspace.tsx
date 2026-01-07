/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module UpscaleWorkspace
 * @responsibility Provide the UI layout for the Upscaler tool
 * @owner LegacyRefactorTeam
 * @includes UpscaleSettings, BatchQueue, QualityAnalyzer, ComparisonSlider, ToolHeader, AssistantPanel
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize, Layers, Download, RotateCcw } from 'lucide-react';
import { Language, ToolConfig } from '../../../types';
import { useUpscaleController } from '../hooks/useUpscaleController';
import { Button, PrimaryActionButton } from '../../../ui/components';
import { ToolHeader } from '../../../ui/components/ToolHeader';
import { AssistantPanel } from '../../../components/AssistantPanel'; // Ensure this path is correct
import { UploadZone } from '../../../components/UploadZone';
import { BatchQueue } from '../../../components/BatchQueue';
import { QualityAnalyzer } from '../../../components/QualityAnalyzer';
import { UpscaleSettings } from '../../../components/UpscaleSettings';
import { ComparisonSlider } from '../../../components/ComparisonSlider';
import { BenchmarkPanel } from '../../../components/BenchmarkPanel';
import { RecentHistory } from '../../../components/RecentHistory';
import { UI_TEXT } from '../../../constants';

interface UpscaleWorkspaceProps {
    tool: ToolConfig;
    language: Language;
    onBack: () => void;
    onSaveHistory: (original: string | undefined, generated: string) => void;
}

export const UpscaleWorkspace: React.FC<UpscaleWorkspaceProps> = ({ tool, language, onBack, onSaveHistory }) => {
    const controller = useUpscaleController(tool, onSaveHistory);
    const {
        originalImage, generatedImage, loading, error, settings, analysis, benchmark,
        batchMode, queue, isProcessingQueue,
        setSettings, setBatchMode, handleUpload, handleProcess, handleCancel,
        handleAnalyzeQuality, processBatchQueue, handleClearQueue, handleRemoveJob,
        loadFromHistory, setOriginalImage, setGeneratedImage
    } = controller;

    const [showAssistant, setShowAssistant] = useState(false);
    const text = UI_TEXT[language] || UI_TEXT['en'];
    const isEn = language === 'en';

    // Download Logic
    const handleDownload = async () => {
        if (!generatedImage) return;
        const filename = `pixelforge-upscale-${Date.now()}.png`;
        const link = document.createElement('a');
        link.href = generatedImage;
        link.download = filename;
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
                {/* LEFT COLUMN: Controls */}
                <div className={`flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 transition-all duration-300 ${showAssistant ? 'lg:pr-4' : ''}`}>
                    <div className="lg:col-span-4 space-y-6">
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 relative z-20">

                            {/* Mode Toggle */}
                            <div className="bg-gray-100 p-1 rounded-xl flex mb-4">
                                <button
                                    onClick={() => setBatchMode('single')}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${batchMode === 'single' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                                >
                                    <Maximize size={14} /> Focus Mode
                                </button>
                                <button
                                    onClick={() => setBatchMode('batch')}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${batchMode === 'batch' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                                >
                                    <Layers size={14} /> Batch Studio
                                </button>
                            </div>

                            {/* Analysis & Settings */}
                            {batchMode === 'single' && originalImage && (
                                <QualityAnalyzer
                                    analysis={analysis}
                                    isAnalyzing={loading}
                                    language={language}
                                />
                            )}

                            <div className="bg-surface p-6 rounded-3xl shadow-sm border border-gray-100">
                                <UpscaleSettings
                                    settings={settings}
                                    onChange={setSettings}
                                    onAnalyze={handleAnalyzeQuality}
                                    isAnalyzing={loading}
                                    analysis={analysis}
                                    language={language}
                                />
                            </div>
                        </motion.div>

                        {/* Actions */}
                        <div className="bg-surface p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4 sticky top-24 z-30">
                            {batchMode === 'batch' ? (
                                <PrimaryActionButton
                                    onClick={processBatchQueue}
                                    isLoading={isProcessingQueue}
                                    disabled={queue.filter(j => j.status === 'pending').length === 0}
                                    className="w-full py-4 text-lg"
                                >
                                    {isEn ? `Process Batch (${queue.filter(j => j.status === 'pending').length})` : `معالجة الدفعة (${queue.length})`}
                                </PrimaryActionButton>
                            ) : (
                                originalImage && (
                                    <PrimaryActionButton
                                        onClick={handleProcess}
                                        isLoading={loading}
                                        className="w-full py-4 text-lg"
                                    >
                                        {isEn ? 'Upscale Image' : 'تكبير الصورة'}
                                    </PrimaryActionButton>
                                )
                            )}

                            {generatedImage && batchMode === 'single' && (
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

                    {/* RIGHT COLUMN: Workspace */}
                    <div className="lg:col-span-8 relative z-10">
                        <AnimatePresence mode="wait">
                            {batchMode === 'batch' ? (
                                <motion.div key="batch-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                                    <UploadZone
                                        onFileSelect={(b64, file) => handleUpload(b64, file)}
                                        text={{ title: isEn ? "Add Images to Batch" : "أضف صور للدفعة", desc: isEn ? "Drop multiple files to queue them" : "أسقط ملفات متعددة" }}
                                    />
                                    <BatchQueue
                                        jobs={queue}
                                        isProcessing={isProcessingQueue}
                                        onClear={handleClearQueue}
                                        onRemove={handleRemoveJob}
                                        language={language}
                                    />
                                </motion.div>
                            ) : (
                                <motion.div key="standard-view" className="space-y-6">
                                    {/* Upload / Empty State */}
                                    {!originalImage && (
                                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-surface p-12 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col justify-center min-h-[500px]">
                                            <UploadZone onFileSelect={(b64) => handleUpload(b64)} text={{ title: text.uploadTitle, desc: text.uploadDesc }} />
                                            <RecentHistory toolId={tool.id} onSelect={loadFromHistory} />
                                        </motion.div>
                                    )}

                                    {/* Original Image Preview */}
                                    {originalImage && !generatedImage && !loading && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative rounded-[2rem] overflow-hidden shadow-lg border border-gray-100 bg-gray-50 min-h-[500px] flex items-center justify-center group">
                                            <img src={originalImage} alt="Original" className="max-w-full max-h-[700px] object-contain shadow-2xl transition-all duration-300" />
                                            <button onClick={() => setOriginalImage(null)} className="absolute top-6 right-6 p-3 bg-white/90 rounded-full hover:bg-white text-gray-700 shadow-xl backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 z-10">
                                                <RotateCcw size={20} />
                                            </button>
                                        </motion.div>
                                    )}

                                    {/* Loading State */}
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

                                    {/* Result Comparison */}
                                    {generatedImage && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                            <div className="bg-white p-2 rounded-[2rem] shadow-sm border border-gray-100">
                                                <ComparisonSlider original={originalImage!} generated={generatedImage} />
                                            </div>
                                            {benchmark && (
                                                <BenchmarkPanel result={benchmark} language={language} />
                                            )}
                                            <div className="flex justify-center">
                                                <Button variant="ghost" onClick={() => { setGeneratedImage(null); setOriginalImage(null); }}>Start New Session</Button>
                                            </div>
                                        </motion.div>
                                    )}
                                </motion.div>
                            )}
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
