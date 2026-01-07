/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { BrandConfig, getText } from './BrandConfig';
import { Language } from '../types';
import { Logo } from '../components/Logo';

interface BrandFooterProps {
    language: Language;
}

export const BrandFooter: React.FC<BrandFooterProps> = ({ language }) => {
    const isEn = language === 'en';

    return (
        <footer className="py-8 border-t border-gray-100 mt-12 bg-white">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
                    {/* Copyright */}
                    <div className="flex items-center gap-2">
                        <Logo size={24} />
                        <span className="font-medium text-gray-700">{BrandConfig.appName}</span>
                        <span className="text-gray-400">© 2025</span>
                    </div>

                    {/* Powered By Credits */}
                    <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100">
                            <span className="text-lg">⚙️</span>
                            <span className="text-gray-600">
                                {isEn ? 'Powered by' : 'مدعوم بـ'}
                            </span>
                            <span className="font-semibold text-gray-800">{BrandConfig.poweredBy}</span>
                        </div>

                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-full border border-gray-100">
                            <span className="text-lg">🎨</span>
                            <span className="text-gray-600">
                                {isEn ? 'Crafted by' : 'صُنع بواسطة'}
                            </span>
                            <span className="font-semibold text-gray-800">{BrandConfig.craftedBy}</span>
                        </div>
                    </div>
                </div>

                {/* Tagline */}
                <p className="text-center text-xs text-gray-400 mt-4">
                    {getText(BrandConfig.motto, language)}
                </p>
            </div>
        </footer>
    );
};