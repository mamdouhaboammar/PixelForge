/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module IconsmithLeftPanel
 * @responsibility Iconsmith Controls & Input Interface
 * @owner AI Team
 * @includes Prompt Input, Control Panel, Progress Bar
 */

import React from 'react';
import { ArrowLeft, Sparkles, History, Loader2, Wand2 } from 'lucide-react';
import { Tooltip } from '../../../../ui/components';
import { ControlPanel } from '../ControlPanel';
import { IconProgress } from '../IconProgress';
import { IconErrorPanel } from '../IconErrorPanel';
import { IconStatusBar } from '../IconStatusBar';
import { useIconsmithStore } from '../../store/iconsmith.store';

interface IconsmithLeftPanelProps {
    snapshot: any;
    settings: any;
    setSettings: (settings: any) => void;
    handlers: {
        handleGenerate: () => void;
        handleEnhancePrompt: () => void;
        handleCancel: () => void;
        handleRetry: () => void;
        sendEvent: (event: any) => void;
    };
    uiState: {
        isEnhancing: boolean;
        isGenerating: boolean;
        canRefine: boolean;
    };
    onBack?: () => void;
}

export const IconsmithLeftPanel: React.FC<IconsmithLeftPanelProps> = ({
    snapshot,
    settings,
    setSettings,
    handlers,
    uiState,
    onBack
}) => {
    const showHistoryPanel = useIconsmithStore((s) => s.showHistoryPanel);
    const setShowHistoryPanel = useIconsmithStore((s) => s.setShowHistoryPanel);

    const { stage, progress, statusLines, error } = snapshot.context;
    const progressStage = snapshot.context.progressStage;
    const { isEnhancing, isGenerating, canRefine } = uiState;
    const { handleGenerate, handleEnhancePrompt, handleCancel, handleRetry, sendEvent } = handlers;

    return (
        <div className="w-[520px] flex-shrink-0 flex flex-col border-r border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/50 dark:border-slate-800/50">
                <div className="flex items-center gap-3">
                    {onBack && (
                        <button onClick={onBack} className="p-2 hover:bg-slate-200/50 rounded-lg transition-colors text-slate-500">
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                    )}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-900 dark:text-white">IconSmith AI</h1>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Studio-grade icon generation</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Tooltip content="View history" placement="bottom">
                        <button
                            onClick={() => setShowHistoryPanel(!showHistoryPanel)}
                            className={`p-2 rounded-lg transition-all ${showHistoryPanel ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'}`}
                        >
                            <History className="w-5 h-5" />
                        </button>
                    </Tooltip>
                </div>
            </div>

            {/* Content Area - Scrollable */}
            <div className="flex-1 flex flex-col p-6 gap-5 overflow-y-auto custom-scrollbar">

                {/* Prompt Section */}
                <div className="space-y-3">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {canRefine ? 'Refine your icon' : 'Describe your icon'}
                    </label>
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 blur-xl pointer-events-none" />
                        <textarea
                            placeholder={canRefine ? "How would you like to modify this icon?" : "e.g., A futuristic rocket ship with minimal details"}
                            value={settings.semanticIntent}
                            onChange={(e) => setSettings({ semanticIntent: e.target.value })}
                            disabled={isGenerating}
                            rows={2}
                            className="w-full px-4 py-3 pb-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none shadow-sm transition-all text-sm"
                        />

                        {/* Enhance Button - Absolute Positioned */}
                        <div className="absolute bottom-3 end-3 z-10">
                            <Tooltip content={settings.styleReference ? "Enhance using style image" : "Enhance prompt with AI"} placement="top">
                                <button
                                    type="button"
                                    onClick={handleEnhancePrompt}
                                    disabled={isEnhancing || isGenerating || !settings.semanticIntent.trim()}
                                    className={`
                                        flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg 
                                        text-xs font-medium transition-all shadow-sm border
                                        ${settings.semanticIntent.trim()
                                            ? 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 hover:border-purple-300 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-800'
                                            : 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed dark:bg-slate-800 dark:border-slate-700 dark:text-slate-600'
                                        }
                                    `}
                                >
                                    {isEnhancing ? (
                                        <>
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            <span>Magic...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Wand2 className="w-3.5 h-3.5" />
                                            <span>Enhance</span>
                                        </>
                                    )}
                                </button>
                            </Tooltip>
                        </div>
                    </div>

                    {/* Generate Button */}
                    <button
                        type="button"
                        onClick={handleGenerate}
                        disabled={isGenerating || !settings.semanticIntent.trim()}
                        className="w-full group relative flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/25 disabled:shadow-none transition-all duration-200 overflow-hidden text-sm"
                    >
                        {isGenerating ? (
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Crafting Icon...</span>
                            </div>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                <span>{canRefine ? 'Regenerate' : 'Generate Icon'}</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Divider */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-slate-700 to-transparent" />

                {/* Control Panel - All settings visible */}
                <ControlPanel />

                {/* Progress/Error Area (Only when active) */}
                {isGenerating && (
                    <div className="mt-auto animate-in fade-in slide-in-from-top-2">
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200/50 dark:border-slate-700/50">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</h3>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => sendEvent({ type: 'KEEP_WORKING' })}
                                        className="text-[11px] text-blue-500 hover:text-blue-600 hover:underline"
                                        title="Keep working in background while you continue"
                                    >
                                        Keep Working
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        className="text-[11px] text-red-500 hover:text-red-600 hover:underline"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                            <IconProgress progress={progress} stage={progressStage || stage} />
                        </div>
                    </div>
                )}

                {snapshot.matches('error') && error && (
                    <div className="mt-auto">
                        <IconErrorPanel error={error} onRetry={handleRetry} />
                    </div>
                )}
            </div>

            {/* Status Footer */}
            <div className="px-6 py-3 border-t border-slate-200/50 dark:border-slate-800/50 text-xs text-slate-400">
                <IconStatusBar state={snapshot.value as any} meta={(statusLines[statusLines.length - 1] || {}).message} />
            </div>
        </div>
    );
};