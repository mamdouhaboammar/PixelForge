/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scene } from '../scene/SceneModel';
import { Box, Wand2, Sparkles, Image as ImageIcon } from 'lucide-react';
import { Language } from '../../../types';

interface RenderViewportProps {
    scene: Scene | null;
    language: Language;
}

export const RenderViewport: React.FC<RenderViewportProps> = ({ scene, language }) => {
    const isEn = language === 'en';

    if (!scene) return null;

    const hasContent = scene.resultImage || scene.previewImage || (scene.design && scene.targetObject);

    return (
        <div className="w-full h-full max-w-4xl flex items-center justify-center relative">
            <AnimatePresence mode="wait">
                {!hasContent ? (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        className="flex flex-col items-center gap-6 text-center"
                    >
                        <div className="w-24 h-24 rounded-[2rem] bg-white shadow-2xl flex items-center justify-center text-gray-200 relative overflow-hidden group">
                            <Box size={42} className="group-hover:text-blue-500 transition-colors duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/0 via-blue-500/0 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold text-gray-400">
                                {isEn ? "Studio Viewport" : "نافذة العرض استوديو"}
                            </h3>
                            <p className="text-sm text-gray-400/80 max-w-xs">
                                {isEn ? "Upload a design and choose an object to start composing your scene." : "ارفع تصميماً واختر مجسماً لبدء تكوين مشهدك."}
                            </p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="w-full h-full flex items-center justify-center p-4"
                    >
                        {scene.resultImage ? (
                            <img
                                src={scene.resultImage}
                                alt="Render result"
                                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl border-4 border-white"
                            />
                        ) : (
                            <div className="relative group">
                                {/* Preview Placeholder */}
                                <div className="w-[500px] h-[500px] bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center border-2 border-gray-50 overflow-hidden relative">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(59,130,246,0.05)_0%,_transparent_70%)]" />

                                    {/* Visual indicators of the scene */}
                                    <div className="flex flex-col items-center gap-4 text-blue-600/20">
                                        <Box size={120} strokeWidth={1} />
                                        <div className="px-6 py-2 rounded-full border border-blue-100 bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider animate-pulse">
                                            {isEn ? "Composition in progress" : "جارٍ تكوين المشهد"}
                                        </div>
                                    </div>

                                    {/* Design Overlay (Simulated) */}
                                    {scene.design && (
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                            <div className="w-32 h-32 opacity-20 transform -rotate-12 border-2 border-dashed border-blue-400 rounded-lg flex items-center justify-center">
                                                <ImageIcon size={24} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {scene.status === 'rendering' && (
                            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex flex-col items-center justify-center gap-4 z-10 transition-all duration-700">
                                <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                                <div className="px-4 py-2 bg-white/80 backdrop-blur-md rounded-xl shadow-xl border border-white flex items-center gap-3">
                                    <Sparkles size={16} className="text-blue-600 animate-pulse" />
                                    <span className="text-xs font-bold text-gray-700 uppercase tracking-widest">{isEn ? 'AI Rendering...' : 'جارٍ التصيير...'}</span>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Helpers */}
            <div className="absolute bottom-6 left-6 flex items-center gap-2">
                <div className="px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-lg shadow-sm border border-gray-100 text-[10px] font-bold text-gray-500 uppercase flex items-center gap-2">
                    <Wand2 size={12} className="text-blue-500" />
                    {isEn ? "Real-time Composer v2.0" : "مؤلف الوقت الحقيقي"}
                </div>
            </div>
        </div>
    );
};
