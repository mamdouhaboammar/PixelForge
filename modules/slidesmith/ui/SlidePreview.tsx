/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { Download, RotateCcw, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { SlideResult, SlideAnalysis } from '../types';
import { Button } from '../../../ui/components/Button';

interface SlidePreviewProps {
    result: SlideResult | null;
    isLoading: boolean;
    onExport: () => void;
    onReset: () => void;
    isRTL?: boolean;
}

export const SlidePreview: React.FC<SlidePreviewProps> = ({
    result,
    isLoading,
    onExport,
    onReset,
    isRTL = false,
}) => {
    const [showAnalysis, setShowAnalysis] = React.useState(false);

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm h-full min-h-[500px] flex flex-col items-center justify-center">
                <div className="relative">
                    <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                    <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-blue-600 animate-pulse" />
                </div>
                <div className="mt-6 text-center">
                    <p className="text-lg font-semibold text-gray-700 animate-pulse">
                        {isRTL ? 'جاري تصميم السلايد...' : 'Designing your slide...'}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                        {isRTL ? 'الذكاء الاصطناعي يحلل المحتوى ويصمم التخطيط' : 'AI is analyzing content and creating the layout'}
                    </p>
                </div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm h-full min-h-[500px] flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center p-8">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                        <Sparkles className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">
                        {isRTL ? 'معاينة السلايد' : 'Slide Preview'}
                    </h3>
                    <p className="text-sm text-gray-500 max-w-xs">
                        {isRTL
                            ? 'أضف المحتوى وحدد التوجيهات الإبداعية، ثم اضغط "تصميم السلايد"'
                            : 'Add your content and creative direction, then click "Design Slide"'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            {/* Preview Image */}
            <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 p-4">
                <img
                    src={result.image}
                    alt="Generated Slide"
                    className="w-full rounded-xl shadow-2xl border border-white/50"
                />

                {/* Duration Badge */}
                <div className="absolute top-6 right-6 bg-black/60 text-white px-3 py-1.5 rounded-lg text-xs font-medium backdrop-blur-sm">
                    {(result.durationMs / 1000).toFixed(1)}s
                </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-gray-100 flex gap-3">
                <Button
                    onClick={onExport}
                    variant="primary"
                    className="flex-1"
                    leftIcon={<Download size={18} />}
                >
                    {isRTL ? 'تحميل PNG' : 'Export PNG'}
                </Button>
                <Button
                    onClick={onReset}
                    variant="secondary"
                    leftIcon={<RotateCcw size={18} />}
                >
                    {isRTL ? 'جديد' : 'New'}
                </Button>
            </div>

            {/* Analysis Section (Collapsible) */}
            {result.analysis && (
                <div className="border-t border-gray-100">
                    <button
                        onClick={() => setShowAnalysis(!showAnalysis)}
                        className="w-full px-4 py-3 flex items-center justify-between text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                        <span>{isRTL ? 'تحليل التصميم' : 'Design Analysis'}</span>
                        {showAnalysis ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>

                    {showAnalysis && (
                        <div className="px-4 pb-4 space-y-3 text-sm" dir={isRTL ? 'rtl' : 'ltr'}>
                            {result.analysis.coreMessage && (
                                <div>
                                    <span className="font-semibold text-gray-700">
                                        {isRTL ? 'الرسالة الأساسية: ' : 'Core Message: '}
                                    </span>
                                    <span className="text-gray-600">{result.analysis.coreMessage}</span>
                                </div>
                            )}

                            {result.analysis.visualStrategy && (
                                <div>
                                    <span className="font-semibold text-gray-700">
                                        {isRTL ? 'الاستراتيجية البصرية: ' : 'Visual Strategy: '}
                                    </span>
                                    <span className="text-gray-600">{result.analysis.visualStrategy}</span>
                                </div>
                            )}

                            {result.analysis.designerNotes && (
                                <div>
                                    <span className="font-semibold text-gray-700">
                                        {isRTL ? 'ملاحظات للمصمم: ' : 'Designer Notes: '}
                                    </span>
                                    <span className="text-gray-600">{result.analysis.designerNotes}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};