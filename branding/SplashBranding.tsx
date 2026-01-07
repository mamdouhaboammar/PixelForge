/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { motion } from 'framer-motion';
import { BrandConfig, getText } from './BrandConfig';
import { Language } from '../types';
import { Logo } from '../components/Logo';

interface SplashBrandingProps {
    language: Language;
    message?: string;
}

export const SplashBranding: React.FC<SplashBrandingProps> = ({ language, message }) => {
    const loadingMessages = BrandConfig.loadingMessages[language];
    const displayMessage = message || loadingMessages[Math.floor(Math.random() * loadingMessages.length)];

    return (
        <motion.div
            className="flex flex-col items-center justify-center min-h-[400px] bg-gradient-to-b from-gray-50 to-white rounded-3xl p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {/* Animated Logo */}
            <motion.div
                className="mb-6 rounded-2xl shadow-xl"
                animate={{
                    scale: [1, 1.05, 1],
                    boxShadow: [
                        "0 10px 40px rgba(59, 130, 246, 0.3)",
                        "0 10px 60px rgba(147, 51, 234, 0.4)",
                        "0 10px 40px rgba(59, 130, 246, 0.3)"
                    ]
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            >
                <Logo size={80} />
            </motion.div>

            {/* App Name */}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {BrandConfig.appName.split(' ')[0]}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">
                    {BrandConfig.appName.split(' ')[1]}
                </span>
            </h1>

            {/* Motto */}
            <p className="text-gray-500 text-sm mb-6">{getText(BrandConfig.motto, language)}</p>

            {/* Loading Animation */}
            <div className="flex items-center gap-2 mb-4">
                <motion.div
                    className="w-2 h-2 bg-blue-500 rounded-full"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                    className="w-2 h-2 bg-purple-500 rounded-full"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
                />
                <motion.div
                    className="w-2 h-2 bg-blue-500 rounded-full"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
                />
            </div>

            {/* Loading Message */}
            <motion.p
                className="text-sm text-gray-400 italic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                {displayMessage}
            </motion.p>

            {/* Powered By Badge */}
            <motion.div
                className="mt-8 text-xs text-gray-400"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                ⚙️ {language === 'en' ? 'Powered by' : 'مدعوم بـ'} {BrandConfig.poweredBy}
            </motion.div>
        </motion.div>
    );
};