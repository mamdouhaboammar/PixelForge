/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { motion } from 'framer-motion';
import { BrandConfig, getText } from './BrandConfig';
import { Language } from '../types';
import { X, Sparkles, Quote } from 'lucide-react';
import { Logo } from '../components/Logo';

interface AboutDialogProps {
    isOpen: boolean;
    onClose: () => void;
    language: Language;
}

export const AboutDialog: React.FC<AboutDialogProps> = ({ isOpen, onClose, language }) => {
    const isEn = language === 'en';

    if (!isOpen) return null;

    return (
        <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-[9999] p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative"
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: "spring", damping: 25 }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <X size={20} />
                </button>

                {/* Left Sidebar: Brand Identity */}
                <div className="w-full md:w-[35%] bg-gray-50 border-b md:border-b-0 md:border-r border-gray-100 p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
                    {/* Decorative Background */}
                    <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
                    
                    <div className="relative z-10">
                        <div className="mx-auto mb-6 inline-block shadow-2xl shadow-blue-500/20 rounded-2xl">
                            <Logo size={96} />
                        </div>
                        
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            {BrandConfig.appName.split(' ')[0]}<br/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">
                                {BrandConfig.appName.split(' ')[1]}
                            </span>
                        </h2>
                        
                        <p className="text-gray-500 text-sm mb-8 leading-relaxed px-2">
                            {getText(BrandConfig.tagline, language)}
                        </p>

                        {/* Badges Stack */}
                        <div className="flex flex-col gap-2 w-full max-w-[200px]">
                            <div className="px-3 py-2 bg-white border border-gray-100 rounded-xl shadow-sm text-xs text-gray-600 flex items-center justify-center gap-2">
                                <span>⚙️</span> {BrandConfig.poweredBy}
                            </div>
                            <div className="px-3 py-2 bg-white border border-gray-100 rounded-xl shadow-sm text-xs text-gray-600 flex items-center justify-center gap-2">
                                <span>🎨</span> {BrandConfig.craftedBy}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Content: Details */}
                <div className="flex-1 p-8 md:p-10 overflow-y-auto">
                    {/* Mission Statement */}
                    <div className="mb-8">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Quote size={14} />
                            {isEn ? 'Our Mission' : 'رسالتنا'}
                        </h3>
                        <p className="text-gray-600 text-sm leading-7 whitespace-pre-line">
                            {getText(BrandConfig.description, language)}
                        </p>
                    </div>

                    {/* Brand Values */}
                    <div className="mb-8">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Sparkles size={14} />
                            {isEn ? 'Core Values' : 'القيم الجوهرية'}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {BrandConfig.values.map((value) => (
                                <div
                                    key={value.key}
                                    className="bg-gray-50 hover:bg-blue-50/50 transition-colors rounded-xl p-3 border border-gray-100"
                                >
                                    <h4 className="text-sm font-semibold text-gray-900 mb-1">{value.key}</h4>
                                    <p className="text-[11px] text-gray-500 leading-snug">{getText(value.text, language)}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer / Legal */}
                    <div className="pt-6 border-t border-gray-100">
                        <p className="text-[10px] text-gray-400 leading-relaxed">
                            {getText(BrandConfig.legal, language)}
                        </p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};