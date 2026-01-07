/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { Languages, HelpCircle } from 'lucide-react';

interface ContentInputProps {
    value: string;
    onChange: (value: string) => void;
    language: 'en' | 'ar';
    onLanguageChange: (lang: 'en' | 'ar') => void;
    disabled?: boolean;
}

/**
 * Detect if text contains primarily Arabic characters
 */
function detectArabic(text: string): boolean {
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
    const arabicChars = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
    return arabicChars > text.length * 0.3;
}

const EXAMPLE_CONTENT = {
    en: `Q3 Revenue Growth: +23%

Key Drivers:
• New enterprise clients acquired
• Product line expansion
• Regional market growth
• Customer retention improved

Next Quarter Focus:
• Launch premium tier
• Expand to APAC region`,

    ar: `خطوات إطلاق منتج ناجح:

١. دراسة السوق والمنافسين
٢. تحديد الجمهور المستهدف
٣. بناء هوية بصرية قوية
٤. إطلاق حملة تسويقية
٥. قياس النتائج والتحسين المستمر`,
};

export const ContentInput: React.FC<ContentInputProps> = ({
    value,
    onChange,
    language,
    onLanguageChange,
    disabled = false,
}) => {
    // Auto-detect language from content
    const handleContentChange = (newValue: string) => {
        onChange(newValue);

        // Auto-switch language if content is primarily Arabic
        if (newValue.length > 10) {
            const isArabic = detectArabic(newValue);
            if (isArabic && language === 'en') {
                onLanguageChange('ar');
            } else if (!isArabic && language === 'ar' && newValue.length > 50) {
                onLanguageChange('en');
            }
        }
    };

    const loadExample = () => {
        onChange(EXAMPLE_CONTENT[language]);
    };

    const isRTL = language === 'ar';
    const charCount = value.length;

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-700">
                        {isRTL ? 'المحتوى النصي' : 'Raw Content'}
                    </span>
                    <div className="relative group">
                        <HelpCircle size={14} className="text-gray-400 cursor-help" />
                        <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                            {isRTL
                                ? 'الصق النص العادي الذي تريد تحويله إلى سلايد مصممة. الأداة ستقوم بتحليل المحتوى وتصميم سلايد احترافية.'
                                : 'Paste the plain text you want to transform into a designed slide. The AI will analyze the content and create a professional slide layout.'}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Language Toggle */}
                    <button
                        onClick={() => onLanguageChange(language === 'en' ? 'ar' : 'en')}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={disabled}
                    >
                        <Languages size={14} />
                        {language === 'en' ? 'EN' : 'عربي'}
                    </button>

                    {/* Load Example */}
                    <button
                        onClick={loadExample}
                        className="px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                        disabled={disabled}
                    >
                        {isRTL ? 'تحميل مثال' : 'Load Example'}
                    </button>
                </div>
            </div>

            {/* Textarea */}
            <textarea
                value={value}
                onChange={(e) => handleContentChange(e.target.value)}
                disabled={disabled}
                dir={isRTL ? 'rtl' : 'ltr'}
                placeholder={isRTL
                    ? 'الصق النص هنا... (عناوين، نقاط، أرقام، أي محتوى تريد تحويله لسلايد)'
                    : 'Paste your content here... (headlines, bullet points, data, any content you want to visualize)'}
                className={`w-full h-64 p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${isRTL ? 'text-right font-arabic' : 'text-left'
                    } ${disabled ? 'bg-gray-50 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-800'}`}
            />

            {/* Footer */}
            <div className="px-4 py-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 bg-gray-50">
                <span>
                    {charCount} {isRTL ? 'حرف' : 'characters'}
                </span>
                <span>
                    {isRTL ? 'سيتم استخدام اتجاه RTL' : 'LTR text direction'}
                </span>
            </div>
        </div>
    );
};
