/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module IconsmithRightPanel
 * @responsibility Iconsmith Visualization & Export
 * @owner AI Team
 * @includes Preview Canvas, Quality Status, Export Actions
 */

import React from 'react';
import { Loader2, Sparkles, Download } from 'lucide-react';
import { IconPreviewCanvas } from '../IconPreviewCanvas';
import { IconControls } from '../IconControls';
import { Popover } from '../../../../ui/components/Popover';

interface IconsmithRightPanelProps {
    snapshot: any;
    uiState: {
        optimisticUrl: string | null;
        qualityStatus: 'idle' | 'running' | 'completed';
        suggestionsReady: boolean;
        isGenerating: boolean;
        isRefining: boolean;
    };
}

export const IconsmithRightPanel: React.FC<IconsmithRightPanelProps> = ({
    snapshot,
    uiState
}) => {
    // Defensive check to prevent crash if snapshot context is missing
    const context = snapshot?.context || {};
    const { currentIconUrl, lastIconUrl, version, historyId } = context;
    const { optimisticUrl, qualityStatus, suggestionsReady, isGenerating, isRefining } = uiState;

    const displayIconUrl = optimisticUrl || currentIconUrl || lastIconUrl || null;

    return (
        <div className="flex-1 bg-slate-100/50 dark:bg-slate-950/50 relative flex flex-col items-center justify-start p-8 overflow-auto custom-scrollbar">
            {/* Background Grid Pattern */}
            <div
                className="absolute inset-0 opacity-[0.02] dark:opacity-[0.04] pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                }}
            />

            <div className="relative w-full max-w-xl flex-1 flex flex-col items-center justify-center">
                <IconPreviewCanvas
                    imageUrl={displayIconUrl}
                    isGenerating={isGenerating}
                    version={version}
                    isRefining={isRefining && isGenerating}
                />

                {/* Quality & Suggestions Badges */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 z-10 items-end">
                    {qualityStatus === 'running' && (
                        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                            <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Checking quality...</span>
                        </div>
                    )}

                    {suggestionsReady && (
                        <div className="bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-full shadow-sm border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                            <Sparkles className="w-3 h-3 text-emerald-500" />
                            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Suggestions ready</span>
                        </div>
                    )}
                </div>

                {/* Export Trigger Button (Popover Mode) */}
                {snapshot.matches('ready') && historyId && (
                    <div className="mt-6 animate-in fade-in slide-in-from-bottom-4 flex justify-center relative">
                        <Popover
                            placement="top"
                            content={<IconControls iconId={historyId} />}
                            contentClassName="w-80"
                        >
                            <button
                                className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl shadow-lg shadow-slate-200/50 border border-slate-200 transition-all hover:scale-105 active:scale-95"
                            >
                                <Download className="w-5 h-5 text-blue-600" />
                                <span>Export Options</span>
                            </button>
                        </Popover>
                    </div>
                )}
            </div>
        </div>
    );
};
