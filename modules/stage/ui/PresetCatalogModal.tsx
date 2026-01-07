/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Search,
    Package,
    Coffee,
    Shirt,
    Smartphone,
    PenTool,
    RectangleHorizontal,
    Check
} from 'lucide-react';
import { PRESET_CATEGORIES, PresetObject, PresetCategory } from '../objects/PresetObjects';
import { Language } from '../../../types';

interface PresetCatalogModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (preset: PresetObject) => void;
    language: Language;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<any>> = {
    'packaging': Package,
    'drinkware': Coffee,
    'apparel': Shirt,
    'tech': Smartphone,
    'stationery': PenTool,
    'signage': RectangleHorizontal
};

export const PresetCatalogModal: React.FC<PresetCatalogModalProps> = ({
    isOpen,
    onClose,
    onSelect,
    language
}) => {
    const [selectedCategory, setSelectedCategory] = useState<string>(PRESET_CATEGORIES[0]?.id || '');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPreset, setSelectedPreset] = useState<PresetObject | null>(null);
    const isEn = language === 'en';

    const filteredPresets = useMemo(() => {
        const category = PRESET_CATEGORIES.find(c => c.id === selectedCategory);
        if (!category) return [];

        if (!searchQuery.trim()) return category.presets;

        const lowerQuery = searchQuery.toLowerCase();
        return category.presets.filter(p =>
            p.object.name.toLowerCase().includes(lowerQuery) ||
            p.tags.some(t => t.includes(lowerQuery))
        );
    }, [selectedCategory, searchQuery]);

    const handleConfirm = () => {
        if (selectedPreset) {
            onSelect(selectedPreset);
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                {isEn ? "Object Catalog" : "كتالوج المجسمات"}
                            </h2>
                            <p className="text-sm text-gray-500 mt-0.5">
                                {isEn ? "Choose a preset to start with" : "اختر قالبًا للبدء"}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Search */}
                    <div className="px-6 py-4 border-b border-gray-50">
                        <div className="relative">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder={isEn ? "Search presets..." : "ابحث عن قالب..."}
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex flex-1 overflow-hidden">
                        {/* Category Sidebar */}
                        <div className="w-48 border-r border-gray-50 py-4 overflow-y-auto shrink-0">
                            {PRESET_CATEGORIES.map(category => {
                                const Icon = CATEGORY_ICONS[category.id] || Package;
                                const isActive = selectedCategory === category.id;

                                return (
                                    <button
                                        key={category.id}
                                        onClick={() => setSelectedCategory(category.id)}
                                        className={`w-full px-4 py-3 flex items-center gap-3 transition-all ${isActive
                                                ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600'
                                                : 'text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        <Icon size={18} />
                                        <span className="text-sm font-semibold">
                                            {isEn ? category.nameEn : category.nameAr}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Presets Grid */}
                        <div className="flex-1 p-6 overflow-y-auto">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {filteredPresets.map(preset => {
                                    const isSelected = selectedPreset?.id === preset.id;

                                    return (
                                        <motion.button
                                            key={preset.id}
                                            onClick={() => setSelectedPreset(preset)}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className={`relative p-4 rounded-2xl border-2 transition-all text-left ${isSelected
                                                    ? 'border-blue-500 bg-blue-50/50 shadow-lg shadow-blue-500/10'
                                                    : 'border-gray-100 hover:border-gray-200 hover:shadow-md'
                                                }`}
                                        >
                                            {/* Thumbnail Placeholder */}
                                            <div className={`aspect-square rounded-xl mb-3 flex items-center justify-center ${isSelected ? 'bg-blue-100' : 'bg-gray-100'
                                                }`}>
                                                <Package size={32} className={isSelected ? 'text-blue-500' : 'text-gray-300'} />
                                            </div>

                                            <h4 className="font-bold text-sm text-gray-800 truncate">
                                                {preset.object.name}
                                            </h4>
                                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wide mt-0.5">
                                                {preset.object.category}
                                            </p>

                                            {/* Tags */}
                                            <div className="flex flex-wrap gap-1 mt-2">
                                                {preset.tags.slice(0, 3).map(tag => (
                                                    <span key={tag} className="px-1.5 py-0.5 bg-gray-100 rounded text-[8px] font-bold text-gray-500 uppercase">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Selection Indicator */}
                                            {isSelected && (
                                                <div className="absolute top-2 right-2 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                                                    <Check size={14} className="text-white" />
                                                </div>
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {filteredPresets.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <Package size={48} className="mx-auto mb-4 opacity-30" />
                                    <p className="font-medium">{isEn ? "No presets found" : "لا توجد قوالب"}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
                        <div className="text-sm text-gray-500">
                            {selectedPreset ? (
                                <span className="flex items-center gap-2">
                                    <Check size={16} className="text-green-500" />
                                    <span className="font-medium text-gray-700">{selectedPreset.object.name}</span>
                                </span>
                            ) : (
                                isEn ? "Select a preset to continue" : "اختر قالبًا للمتابعة"
                            )}
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={onClose}
                                className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
                            >
                                {isEn ? "Cancel" : "إلغاء"}
                            </button>
                            <button
                                onClick={handleConfirm}
                                disabled={!selectedPreset}
                                className="px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/20"
                            >
                                {isEn ? "Use This Preset" : "استخدم هذا القالب"}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
