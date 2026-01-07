/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { BrandConfig, getText } from './BrandConfig';
import { Language } from '../types';

interface LegalDisclaimerProps {
    language: Language;
    compact?: boolean;
}

export const LegalDisclaimer: React.FC<LegalDisclaimerProps> = ({ language, compact = false }) => {
    if (compact) {
        return (
            <p className="text-[10px] text-gray-400 text-center">
                {language === 'en'
                    ? `${BrandConfig.appName} is developed independently by ${BrandConfig.craftedBy}. Not affiliated with Google LLC.`
                    : `${BrandConfig.appName} مطور بشكل مستقل بواسطة ${BrandConfig.craftedBy}. غير تابع لـ Google LLC.`
                }
            </p>
        );
    }

    return (
        <div className="text-xs text-gray-400 text-center p-4 border-t border-gray-100 bg-gray-50/50">
            <p className="whitespace-pre-line leading-relaxed">
                {getText(BrandConfig.legal, language)}
            </p>
        </div>
    );
};
