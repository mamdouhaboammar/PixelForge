/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useRef, useState } from 'react';
import { Users, Palette, Monitor, FileText, Info, Image as ImageIcon, Layout, X, Upload } from 'lucide-react';
import type { SlideSettings, Audience, Tone, Medium, LayoutStyle } from '../types';

interface CreativeBriefPanelProps {
    settings: SlideSettings;
    onChange: (settings: Partial<SlideSettings>) => void;
    disabled?: boolean;
}

type Tab = 'direction' | 'style' | 'advanced';

const LAYOUT_OPTIONS: { value: LayoutStyle; label: string; icon: string }[] = [
    { value: 'auto', label: 'Auto Smart', icon: '✨' },
    { value: 'grid', label: 'Grid/Cards', icon: '▦' },
    { value: 'split-screen', label: 'Split 50/50', icon: '◫' },
    { value: 'timeline', label: 'Timeline', icon: '→' },
    { value: 'typography-heavy', label: 'Big Type', icon: 'T' },
];

const TONE_OPTIONS: { value: Tone; labelEn: string; labelAr: string; color: string }[] = [
    { value: 'corporate', labelEn: 'Corporate', labelAr: 'رسمي', color: '#1e40af' },
    { value: 'startup', labelEn: 'Startup', labelAr: 'ستارتب', color: '#ec4899' },
    { value: 'bold', labelEn: 'Bold', labelAr: 'جريء', color: '#dc2626' },
    { value: 'educational', labelEn: 'Educational', labelAr: 'تعليمي', color: '#059669' },
    { value: 'minimal', labelEn: 'Minimal', labelAr: 'بسيط', color: '#6b7280' },
];

export const CreativeBriefPanel: React.FC<CreativeBriefPanelProps> = ({
    settings,
    onChange,
    disabled = false,
}) => {
    const isRTL = settings.language === 'ar';
    const [activeTab, setActiveTab] = useState<Tab>('direction');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                onChange({ referenceImage: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col h-full max-h-[600px]">
            {/* Header / Tabs */}
            <div className="px-2 pt-2 border-b border-gray-100 bg-gray-50 flex gap-1">
                {[
                    { id: 'direction', label: isRTL ? 'التوجيه' : 'Direction', icon: Users },
                    { id: 'style', label: isRTL ? 'النمط' : 'Style & Layout', icon: Palette },
                    { id: 'advanced', label: isRTL ? 'متقدم' : 'Advanced', icon: Info },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as Tab)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium rounded-t-lg transition-all ${
                            activeTab === tab.id
                                ? 'bg-white text-blue-600 border-t border-x border-gray-200 shadow-sm relative top-[1px]'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                        <tab.icon size={14} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-6">
                
                {/* 1. DIRECTION TAB */}
                {activeTab === 'direction' && (
                    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block">
                                {isRTL ? 'نبرة العرض' : 'Presentation Tone'}
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {TONE_OPTIONS.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => onChange({ tone: option.value })}
                                        disabled={disabled}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                                            settings.tone === option.value
                                                ? 'ring-2 ring-offset-1'
                                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        style={settings.tone === option.value ? { backgroundColor: option.color, color: 'white', borderColor: option.color } : {}}
                                    >
                                        {isRTL ? option.labelAr : option.labelEn}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block">
                                {isRTL ? 'الجمهور' : 'Audience'}
                            </label>
                            <select
                                value={settings.audience}
                                onChange={(e) => onChange({ audience: e.target.value as any })}
                                disabled={disabled}
                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                            >
                                <option value="executives">Executives & Leadership</option>
                                <option value="clients">External Clients / Sales</option>
                                <option value="public">General Public / Conference</option>
                                <option value="internal">Internal Team</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* 2. STYLE TAB (Reference Image) */}
                {activeTab === 'style' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-200">
                        
                        {/* Reference Image Uploader */}
                        <div className="space-y-2">
                            <label className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <span>{isRTL ? 'نسخ النمط (مرجع)' : 'Style Mimicry (Reference)'}</span>
                                {settings.referenceImage && <span className="text-blue-600">Active</span>}
                            </label>
                            
                            {!settings.referenceImage ? (
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-blue-50/50 hover:border-blue-300 transition-all group"
                                >
                                    <div className="w-10 h-10 rounded-full bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center text-gray-400 group-hover:text-blue-500 transition-colors">
                                        <ImageIcon size={20} />
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium text-center">
                                        {isRTL ? 'ارفع سلايد لتقليد تصميمها' : 'Upload a slide to copy its style'}
                                    </p>
                                    <span className="text-[10px] text-gray-400">AI extracts font, colors & layout</span>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </div>
                            ) : (
                                <div className="relative rounded-xl overflow-hidden border border-blue-200 ring-2 ring-blue-100">
                                    <img src={settings.referenceImage} alt="Ref" className="w-full h-32 object-cover" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={() => onChange({ referenceImage: undefined })}
                                            className="bg-white text-red-500 px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg flex items-center gap-1 hover:bg-red-50"
                                        >
                                            <X size={12} /> Remove
                                        </button>
                                    </div>
                                    <div className="absolute bottom-2 left-2 bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-medium shadow-sm">
                                        Mimicking Style
                                    </div>
                                </div>
                            )}

                            {settings.referenceImage && (
                                <div className="space-y-1 pt-2">
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>Mimicry Strength</span>
                                        <span>{settings.mimicryStrength}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" max="100" 
                                        value={settings.mimicryStrength}
                                        onChange={(e) => onChange({ mimicryStrength: Number(e.target.value) })}
                                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Layout Structure */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block">
                                {isRTL ? 'هيكل التخطيط' : 'Layout Structure'}
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {LAYOUT_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => onChange({ layoutStyle: opt.value })}
                                        disabled={disabled}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border text-left ${
                                            settings.layoutStyle === opt.value
                                                ? 'bg-blue-50 border-blue-200 text-blue-700'
                                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        <span className="text-lg">{opt.icon}</span>
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. ADVANCED TAB */}
                {activeTab === 'advanced' && (
                    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                         {/* Color Override */}
                         <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                                {isRTL ? 'اللون الأساسي' : 'Primary Color Override'}
                            </label>
                            <div className="flex gap-2 items-center">
                                <input 
                                    type="color" 
                                    value={settings.primaryColor || '#000000'}
                                    onChange={(e) => onChange({ primaryColor: e.target.value })}
                                    className="w-8 h-8 rounded-lg border-0 p-0 cursor-pointer"
                                />
                                <span className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                    {settings.primaryColor || 'Auto'}
                                </span>
                                {settings.primaryColor && (
                                    <button onClick={() => onChange({ primaryColor: undefined })} className="text-xs text-red-500 hover:underline">
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Constraints */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                                {isRTL ? 'قيود' : 'Constraints'}
                            </label>
                            <textarea
                                value={settings.constraints || ''}
                                onChange={(e) => onChange({ constraints: e.target.value })}
                                placeholder={isRTL ? 'مثال: بدون صور أشخاص، خلفية بيضاء' : 'e.g., No stock photos, white background only'}
                                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 min-h-[80px] resize-none"
                            />
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
