/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module GenerateWorkspace
 * @responsibility Provide the UI layout for the Image Generator tool
 * @owner LegacyRefactorTeam
 * @includes PromptBuilder, StudioTimeline, Layers, ToolHeader, AssistantPanel
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Download } from 'lucide-react';
import { Language, ToolConfig } from '../../../types';
import { useGenerateController } from '../hooks/useGenerateController';
import { Button, PrimaryActionButton } from '../../../ui/components';
import { ToolHeader } from '../../../ui/components/ToolHeader';
import { AssistantPanel } from '../../../components/AssistantPanel';
import { PromptBuilder } from '../../../components/PromptBuilder';
import { StudioTimeline } from '../../../components/StudioTimeline';
import { UI_TEXT } from '../../../constants';

interface GenerateWorkspaceProps {
    tool: ToolConfig;
    language: Language;
    onBack: () => void;
    onSaveHistory: (original: string | undefined, generated: string) => void;
}

export const GenerateWorkspace: React.FC<GenerateWorkspaceProps> = ({ tool, language, onBack, onSaveHistory }) => {
    const controller = useGenerateController(tool, onSaveHistory);
    const {
        settings, resultImage, isGenerating, error,
        iterations, activeIterationId, isOptimizing,
        updateSettings, handleProcess, handleOptimizePrompt, loadIteration
    } = controller;

    const [showAssistant, setShowAssistant] = useState(false);
    const text = UI_TEXT[language] || UI_TEXT['en'];
    const isEn = language === 'en';

    // Download Logic
    const handleDownload = async () => {
        if (!resultImage) return;
        const link = document.createElement('a');
        link.href = resultImage;
        link.download = `pixelforge-generate-${Date.now()}.png`;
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
                    {/* LEFT COLUMN: Settings */}
                    <div className="lg:col-span-4 space-y-6">
                        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-surface p-6 rounded-3xl shadow-sm border border-gray-100 relative z-20">
                            <PromptBuilder
                                settings={settings}
                                onChange={updateSettings}
                                onOptimize={handleOptimizePrompt}
                                isOptimizing={isOptimizing}
                                language={language}
                            />
                        </motion.div>

                        <div className="bg-surface p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4 sticky top-24 z-30">
                            <PrimaryActionButton
                                onClick={handleProcess}
                                isLoading={isGenerating}
                                className="w-full py-4 text-lg"
                                disabled={!settings.prompt.trim() || isGenerating}
                            >
                                {isEn ? 'Render Frame' : 'صيرورة المشهد'}
                            </PrimaryActionButton>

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

                    {/* RIGHT COLUMN: Viewport */}
                    <div className="lg:col-span-8 relative z-10">
                        <AnimatePresence mode="wait">
                            <div className="space-y-4">
                                <div className="bg-gray-50 rounded-[2rem] min-h-[500px] border border-gray-100 flex items-center justify-center relative overflow-hidden shadow-inner">
                                    {isGenerating ? (
                                        <div className="text-center space-y-4">
                                            <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto"></div>
                                            <p className="text-purple-600 font-medium animate-pulse">{text.processing}</p>
                                        </div>
                                    ) : resultImage ? (
                                        <img src={resultImage} alt="Render" className="max-w-full max-h-[700px] shadow-2xl" />
                                    ) : (
                                        <div className="text-center p-8 opacity-50">
                                            <Layers size={48} className="mx-auto mb-4 text-gray-300" />
                                            <h3 className="text-xl font-bold text-gray-400">Studio Viewport</h3>
                                            <p className="text-sm text-gray-400">Ready to render your vision</p>
                                        </div>
                                    )}
                                </div>

                                {iterations && iterations.length > 0 && (
                                    <StudioTimeline
                                        iterations={iterations}
                                        activeId={activeIterationId}
                                        onSelect={(id, _img) => {
                                            loadIteration(id);
                                        }}
                                        onReusePrompt={(p) => updateSettings({ prompt: p })}
                                    />
                                )}
                            </div>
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
                                    settings={settings}
                                    // Generator does not have analysis yet, passing undefined or null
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