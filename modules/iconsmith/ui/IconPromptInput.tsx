/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState } from 'react';
import { Send, Sparkles, ChevronDown, Wand2, Loader2 } from 'lucide-react';
import { useIconsmithStore } from '../store/iconsmith.store';
import { AdvancedControls } from './AdvancedControls';
import { enhancePrompt } from '../api';
import { Tooltip } from '../../../ui/components';

interface IconPromptInputProps {
  onGenerate: (prompt: string) => void;
  onRefine: (feedback: string) => void;
  isGenerating: boolean;
  canRefine: boolean;
}

export function IconPromptInput({
  onGenerate,
  onRefine,
  isGenerating,
  canRefine,
}: IconPromptInputProps) {
  const settings = useIconsmithStore((state) => state.settings);
  const setSettings = useIconsmithStore((state) => state.setSettings);
  const showAdvancedOptions = useIconsmithStore((state) => state.showAdvancedOptions);
  const setShowAdvancedOptions = useIconsmithStore((state) => state.setShowAdvancedOptions);

  const [refineFeedback, setRefineFeedback] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);

  const refinementChips = [
    'Make it more rounded',
    'Reduce details',
    'Thicker strokes',
    'Friendly',
    'iOS Style',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canRefine && refineFeedback.trim()) {
      onRefine(refineFeedback);
      setRefineFeedback('');
    } else if (settings.semanticIntent.trim()) {
      onGenerate(settings.semanticIntent);
    }
  };

  const handleEnhancePrompt = async () => {
    const currentText = canRefine ? refineFeedback : settings.semanticIntent;

    if (!currentText.trim()) return;

    setIsEnhancing(true);
    try {
      // Pass style reference if available in settings
      const enhanced = await enhancePrompt(currentText, settings.styleReference);

      if (canRefine) {
        setRefineFeedback(enhanced);
      } else {
        setSettings({ semanticIntent: enhanced });
      }
    } catch (error) {
      console.error("Failed to enhance prompt", error);
    } finally {
      setIsEnhancing(false);
    }
  };

  const hasText = (canRefine ? refineFeedback : settings.semanticIntent).trim().length > 0;

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Label */}
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {canRefine ? 'Refine your icon' : 'Describe your icon'}
        </label>

        {/* Input Wrapper */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity duration-300" />
          <textarea
            placeholder={canRefine ? "e.g., Make the lines thicker..." : "e.g., A futuristic rocket ship, minimal style"}
            value={canRefine ? refineFeedback : settings.semanticIntent}
            onChange={(e) =>
              canRefine
                ? setRefineFeedback(e.target.value)
                : setSettings({ semanticIntent: e.target.value })
            }
            disabled={isGenerating}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-0 resize-none shadow-sm transition-all"
          />
        </div>

        {/* Refinement Chips */}
        {canRefine && (
          <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-1">
            {refinementChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setRefineFeedback(chip)}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-transparent hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={
            isGenerating || !hasText
          }
          className="w-full group relative flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-300 disabled:to-slate-400 dark:disabled:from-slate-700 dark:disabled:to-slate-800 text-white rounded-xl font-semibold shadow-md shadow-blue-500/20 disabled:shadow-none transition-all duration-200 overflow-hidden"
        >
          {isGenerating ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Crafting Icon...</span>
            </div>
          ) : (
            <>
              <span className="relative z-10">{canRefine ? 'Refine Icon' : 'Generate Icon'}</span>
              <Send className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform rtl:group-hover:-translate-x-1" />
            </>
          )}
        </button>

        {/* Enhance Prompt Button - Moved Below Generate Button */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleEnhancePrompt}
            disabled={isEnhancing || isGenerating || !hasText}
            className={`
                    group flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                    ${hasText
                ? 'text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20'
                : 'text-slate-400 cursor-not-allowed opacity-50'
              }
                `}
          >
            {isEnhancing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Optimizing Prompt...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                <span>{settings.styleReference ? "Enhance using Style Match" : "Enhance Prompt with AI"}</span>
              </>
            )}
          </button>
        </div>

        {/* Advanced Options Toggle */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ChevronDown
              className={`w-3 h-3 transition-transform ${showAdvancedOptions ? 'rotate-180' : ''}`}
            />
            {showAdvancedOptions ? 'Hide Advanced Controls' : 'Show Advanced Controls'}
          </button>
        </div>

        {/* Advanced Options Panel */}
        {showAdvancedOptions && (
          <div className="animate-in fade-in slide-in-from-top-2 pt-2">
            <AdvancedControls />
          </div>
        )}

      </form>
    </div>
  );
}