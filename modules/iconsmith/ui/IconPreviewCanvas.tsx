/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { Sparkles, ImageIcon, ScanSearch, Wand2, Loader2 } from 'lucide-react';

interface IconPreviewCanvasProps {
  imageUrl: string | null;
  isGenerating?: boolean;
  version?: number;
  isRefining?: boolean;
}

export function IconPreviewCanvas({ imageUrl, isGenerating, version, isRefining }: IconPreviewCanvasProps) {

  return (
    <div className="w-full flex flex-col items-center gap-4">

      {/* Main Canvas Container */}
      <div
        className={`
          relative flex items-center justify-center 
          w-full max-w-md aspect-square 
          rounded-2xl border-2 transition-all duration-500 overflow-hidden
          ${isGenerating && !isRefining
            ? 'border-blue-400/50 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-500/30 shadow-[0_0_40px_-10px_rgba(59,130,246,0.3)]'
            : isRefining 
              ? 'border-purple-400/50 bg-purple-50/50 dark:bg-purple-900/10 dark:border-purple-500/30 shadow-[0_0_40px_-10px_rgba(168,85,247,0.3)]'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm'
          }
        `}
      >
        {/* Checkerboard Background */}
        {(imageUrl || isRefining) && (
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(45deg, #ccc 25%, transparent 25%),
                linear-gradient(-45deg, #ccc 25%, transparent 25%),
                linear-gradient(45deg, transparent 75%, #ccc 75%),
                linear-gradient(-45deg, transparent 75%, #ccc 75%)
              `,
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
            }}
          />
        )}

        {/* Status Badges */}
        <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-2 pointer-events-none">
          {version && version > 0 && !isGenerating && !isRefining && (
            <span className="px-2 py-1 text-[10px] font-bold bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-400 rounded-md border border-slate-200 dark:border-slate-700 shadow-sm backdrop-blur-md">
              v{version}
            </span>
          )}
        </div>

        {/* REFINING OVERLAY - Active State */}
        {isRefining && (
          <div className="absolute inset-0 z-30 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[2px] flex flex-col items-center justify-center animate-in fade-in duration-300">
             <div className="relative">
                <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full animate-pulse" />
                <div className="relative w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-xl flex items-center justify-center border border-purple-200 dark:border-purple-700">
                    <Wand2 className="w-8 h-8 text-purple-600 dark:text-purple-400 animate-[spin_3s_linear_infinite]" />
                </div>
             </div>
             <div className="mt-4 flex items-center gap-2 px-3 py-1.5 bg-white/80 dark:bg-slate-800/80 rounded-full border border-purple-100 dark:border-purple-800 shadow-sm">
                <Loader2 className="w-3.5 h-3.5 text-purple-600 animate-spin" />
                <span className="text-xs font-semibold text-purple-700 dark:text-purple-300">Polishing Icon...</span>
             </div>
          </div>
        )}

        {/* Content Area */}
        <div className="relative z-10 w-full h-full flex items-center justify-center p-12">
          {/* IMAGE STATE */}
          {imageUrl && !isGenerating && (
            <img
              src={imageUrl}
              alt="Generated icon"
              className={`w-full h-full object-contain duration-500 drop-shadow-xl ${isRefining ? 'scale-95 opacity-50 blur-[1px]' : 'animate-in fade-in zoom-in-50'}`}
            />
          )}

          {/* INITIAL GENERATION LOADING STATE */}
          {isGenerating && !isRefining && (
            <div className="relative w-48 h-48 md:w-64 md:h-64">
              <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full animate-pulse" />
              <div className="relative w-full h-full bg-gradient-to-tr from-white/40 to-white/10 dark:from-white/10 dark:to-transparent rounded-3xl border border-white/20 backdrop-blur-sm flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <Sparkles className="w-12 h-12 text-blue-500/50 animate-bounce" />
              </div>
              <p className="absolute -bottom-10 left-0 right-0 text-center text-sm font-medium text-blue-600 dark:text-blue-400 animate-pulse">
                Forging pixel perfect icon...
              </p>
            </div>
          )}

          {/* EMPTY STATE */}
          {!imageUrl && !isGenerating && !isRefining && (
            <div className="text-center space-y-4 max-w-sm opacity-50">
              <div className="w-16 h-16 mx-auto bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-slate-400 dark:text-slate-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Canvas Empty
                </h3>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PIXEL CONTEXT BAR */}
      {imageUrl && !isGenerating && (
        <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <ScanSearch className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Context Check</span>
            </div>
            <div className="h-px flex-1 bg-slate-100 dark:bg-slate-700 mx-3" />
          </div>
          
          <div className="flex justify-around items-end gap-2">
            {/* 16px */}
            <div className="flex flex-col items-center gap-1.5 group">
              <div className="w-10 h-10 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700 flex items-center justify-center transition-colors group-hover:border-blue-200 dark:group-hover:border-blue-800">
                <img
                  src={imageUrl}
                  width={16}
                  height={16}
                  alt="16px"
                  style={{ imageRendering: 'pixelated' }}
                  className="opacity-90"
                />
              </div>
              <span className="text-[9px] font-medium text-slate-400">16px</span>
            </div>

            {/* 32px */}
            <div className="flex flex-col items-center gap-1.5 group">
               <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700 flex items-center justify-center transition-colors group-hover:border-blue-200 dark:group-hover:border-blue-800">
                <img
                  src={imageUrl}
                  width={32}
                  height={32}
                  alt="32px"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <span className="text-[9px] font-medium text-slate-400">32px</span>
            </div>

             {/* 64px */}
             <div className="flex flex-col items-center gap-1.5 group">
               <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center justify-center transition-colors group-hover:border-blue-200 dark:group-hover:border-blue-800 shadow-sm">
                <img
                  src={imageUrl}
                  width={64}
                  height={64}
                  alt="64px"
                />
              </div>
              <span className="text-[9px] font-medium text-slate-400">64px</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}