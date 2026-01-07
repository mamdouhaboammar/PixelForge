/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import { ContentInput } from './ContentInput';
import { CreativeBriefPanel } from './CreativeBriefPanel';
import { SlidePreview } from './SlidePreview';
import { PrimaryActionButton } from '../../../ui/components/PrimaryActionButton';
import { generateSlide, exportSlide } from '../api';
import type { SlideSettings, SlideResult } from '../types';
import { DEFAULT_SLIDE_SETTINGS } from '../types';

/**
 * Main workspace for SlideSmith tool
 */
export const SlidesmithWorkspace: React.FC = () => {
    const [settings, setSettings] = useState<SlideSettings>(DEFAULT_SLIDE_SETTINGS);
    const [result, setResult] = useState<SlideResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSettingsChange = useCallback((partial: Partial<SlideSettings>) => {
        setSettings((prev) => ({ ...prev, ...partial }));
    }, []);

    const handleContentChange = useCallback((rawContent: string) => {
        setSettings((prev) => ({ ...prev, rawContent }));
    }, []);

    const handleLanguageChange = useCallback((language: 'en' | 'ar') => {
        setSettings((prev) => ({ ...prev, language }));
    }, []);

    const handleGenerate = useCallback(async () => {
        if (!settings.rawContent.trim()) {
            setError(settings.language === 'ar' ? 'الرجاء إدخال المحتوى أولاً' : 'Please enter content first');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const slideResult = await generateSlide(settings);
            setResult(slideResult);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Generation failed';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, [settings]);

    const handleExport = useCallback(() => {
        if (result?.image) {
            exportSlide(result.image, `slidesmith-${Date.now()}.png`);
        }
    }, [result]);

    const handleReset = useCallback(() => {
        setResult(null);
        setSettings(DEFAULT_SLIDE_SETTINGS);
        setError(null);
    }, []);

    const isRTL = settings.language === 'ar';
    const canGenerate = settings.rawContent.trim().length > 0 && !isLoading;

    return (
        <div className="h-full flex flex-col lg:flex-row gap-6" dir={isRTL ? 'rtl' : 'ltr'}>
            {/* Left Panel: Input & Settings */}
            <div className="lg:w-[400px] flex-shrink-0 space-y-4">
                {/* Content Input */}
                <ContentInput
                    value={settings.rawContent}
                    onChange={handleContentChange}
                    language={settings.language}
                    onLanguageChange={handleLanguageChange}
                    disabled={isLoading}
                />

                {/* Creative Brief */}
                <CreativeBriefPanel
                    settings={settings}
                    onChange={handleSettingsChange}
                    disabled={isLoading}
                />

                {/* Generate Button */}
                <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
                    <PrimaryActionButton
                        onClick={handleGenerate}
                        isLoading={isLoading}
                        disabled={!canGenerate}
                        className="w-full py-4 text-base"
                    >
                        <Sparkles size={18} className="mr-2" />
                        {isRTL ? 'تصميم السلايد' : 'Design Slide'}
                    </PrimaryActionButton>

                    {error && (
                        <div className="mt-3 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}
                </div>
            </div>

            {/* Right Panel: Preview */}
            <div className="flex-1 min-w-0">
                <SlidePreview
                    result={result}
                    isLoading={isLoading}
                    onExport={handleExport}
                    onReset={handleReset}
                    isRTL={isRTL}
                />
            </div>
        </div>
    );
};
