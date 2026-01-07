/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Keyboard Shortcuts Modal
 * Displays all available keyboard shortcuts
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';
import { ShortcutGroup, formatShortcut, KeyboardShortcut } from '../hooks/useKeyboardShortcuts';
import { Language } from '../../../types';

interface KeyboardShortcutsModalProps {
    isOpen: boolean;
    onClose: () => void;
    shortcutGroups: ShortcutGroup[];
    language: Language;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
    isOpen,
    onClose,
    shortcutGroups,
    language
}) => {
    const isEn = language === 'en';

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                                <Keyboard className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">
                                {isEn ? 'Keyboard Shortcuts' : 'اختصارات لوحة المفاتيح'}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                        {shortcutGroups.map(group => (
                            <div key={group.name}>
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                                    {isEn ? group.name : group.nameAr}
                                </h3>
                                <div className="space-y-2">
                                    {group.shortcuts.map((shortcut, idx) => (
                                        <ShortcutRow
                                            key={`${group.name}-${idx}`}
                                            shortcut={shortcut}
                                            isEn={isEn}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                        <p className="text-xs text-gray-400 text-center">
                            {isEn
                                ? 'Press ? to open this modal anytime'
                                : 'اضغط ? لفتح هذه النافذة في أي وقت'}
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

const ShortcutRow: React.FC<{ shortcut: KeyboardShortcut; isEn: boolean }> = ({
    shortcut,
    isEn
}) => {
    const formatted = formatShortcut(shortcut);
    const keys = formatted.includes('+')
        ? formatted.split('+')
        : formatted.split('').filter(c => c !== ' ');

    return (
        <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors">
            <span className="text-sm text-gray-700">
                {isEn ? shortcut.description : shortcut.descriptionAr}
            </span>
            <div className="flex items-center gap-1">
                {keys.map((key, idx) => (
                    <kbd
                        key={idx}
                        className="px-2 py-1 bg-gray-100 border border-gray-200 rounded-md text-xs font-mono font-bold text-gray-600 shadow-sm"
                    >
                        {key}
                    </kbd>
                ))}
            </div>
        </div>
    );
};
