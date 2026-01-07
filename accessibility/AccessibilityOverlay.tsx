/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { keyboardEngine } from './KeyboardEngine';
import { X, Keyboard } from 'lucide-react';

export const AccessibilityOverlay: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const [shortcuts, setShortcuts] = useState<Record<string, string>>({});

    useEffect(() => {
        setShortcuts(keyboardEngine.getShortcuts());
        const unsub = keyboardEngine.subscribe(setShortcuts);
        return () => { unsub(); };
    }, []);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.9, y: 20 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                    <Keyboard size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">Keyboard Shortcuts</h2>
                                    <p className="text-sm text-gray-500">Navigation & Actions</p>
                                </div>
                            </div>
                            <button 
                                onClick={onClose} 
                                className="p-2 hover:bg-gray-200 rounded-full text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                aria-label="Close shortcuts overlay"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="p-6 max-h-[60vh] overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.entries(shortcuts).map(([key, desc]) => (
                                    <div key={key} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-purple-200 hover:bg-purple-50 transition-colors">
                                        <span className="text-sm font-medium text-gray-700">{desc}</span>
                                        <div className="flex gap-1">
                                            {key.split('+').map((k, i) => (
                                                <kbd key={i} className="px-2 py-1 bg-white border border-gray-200 rounded-md text-xs font-mono font-bold text-gray-500 shadow-sm uppercase">
                                                    {k}
                                                </kbd>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        <div className="p-4 bg-gray-50 border-t border-gray-100 text-center text-xs text-gray-400 flex justify-between px-6">
                            <span>Press <kbd className="font-bold">ESC</kbd> to close</span>
                            <span>PixelForge Accessibility Engine v1.0</span>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};