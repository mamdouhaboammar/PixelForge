/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Download, Trash2, ArrowRight } from 'lucide-react';
import { Scene } from '../scene/SceneModel';
import { Language } from '../../../types';
import { stageOrchestrator } from '../core/StageOrchestrator';

interface RenderHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    scene: Scene | null;
    language: Language;
}

export const RenderHistoryModal: React.FC<RenderHistoryModalProps> = ({ isOpen, onClose, scene, language }) => {
    const isEn = language === 'en';

    if (!scene) return null;

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return new Intl.DateTimeFormat(isEn ? 'en-US' : 'ar-EG', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    const handleDownload = (image: string, index: number) => {
        const link = document.createElement('a');
        link.href = image;
        link.download = `${scene.name}-render-${index + 1}.png`;
        link.click();
    };

    const handleRestore = (historyItem: any) => {
        stageOrchestrator.updateScene(scene.id, {
            targetObject: historyItem.settingsSnapshot?.targetObject,
            material: historyItem.settingsSnapshot?.material,
            lighting: historyItem.settingsSnapshot?.lighting,
            camera: historyItem.settingsSnapshot?.camera,
            environment: historyItem.settingsSnapshot?.environment,
        });
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl max-h-[80vh] bg-white rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="h-16 px-6 flex items-center justify-between border-b border-gray-100 bg-gradient-to-b from-white to-gray-50/50 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm shadow-blue-500/20">
                                    <Clock size={18} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 text-base">
                                        {isEn ? "Render History" : "سجل التصيير"}
                                    </h3>
                                    <p className="text-xs text-gray-400">
                                        {scene.name} • {scene.renderHistory.length} {isEn ? "renders" : "تصيير"}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-10 h-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {scene.renderHistory.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                    <Clock size={48} className="mb-4 opacity-50" />
                                    <p className="text-sm font-medium">
                                        {isEn ? "No renders yet" : "لا يوجد تصييرات بعد"}
                                    </p>
                                    <p className="text-xs text-gray-300 mt-1">
                                        {isEn ? "Compose a scene to see history" : "قم بتكوين مشهد لرؤية السجل"}
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                    {scene.renderHistory.slice().reverse().map((item, index) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="group bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all"
                                        >
                                            {/* Thumbnail */}
                                            <div className="aspect-square bg-gray-100 relative overflow-hidden">
                                                {item.image ? (
                                                    <img
                                                        src={item.image}
                                                        alt={`Render ${index + 1}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                        <Clock size={32} />
                                                    </div>
                                                )}

                                                {/* Overlay actions */}
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => handleDownload(item.image, index)}
                                                        className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all"
                                                        title={isEn ? "Download" : "تحميل"}
                                                    >
                                                        <Download size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleRestore(item)}
                                                        className="w-10 h-10 rounded-xl bg-blue-500 hover:bg-blue-600 flex items-center justify-center text-white transition-all"
                                                        title={isEn ? "Restore Settings" : "استعادة الإعدادات"}
                                                    >
                                                        <ArrowRight size={18} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Info */}
                                            <div className="p-3">
                                                <p className="text-xs font-bold text-gray-700">
                                                    {isEn ? `Render #${scene.renderHistory.length - index}` : `تصيير #${scene.renderHistory.length - index}`}
                                                </p>
                                                <p className="text-[10px] text-gray-400 mt-0.5">
                                                    {formatDate(item.timestamp)}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
