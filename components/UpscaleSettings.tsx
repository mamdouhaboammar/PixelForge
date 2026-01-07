/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState } from 'react';
import { UpscaleSettings as SettingsType, ImageAnalysis, Language } from '../types';
import { ShieldCheck, Monitor, Image as ImageIcon, PenTool, Type, FileSearch, Zap } from 'lucide-react';
import { Button, InfoTooltip } from '../ui/components';
import { PrimaryActionButton } from '../ui/components/PrimaryActionButton';
import { HELP_TEXT } from '../constants';

interface UpscaleSettingsProps {
  settings: SettingsType;
  onChange: (settings: SettingsType) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  analysis: ImageAnalysis | null;
  language: Language;
}

const PRESETS = [
  { id: 'universal', icon: Zap, label: 'Universal' },
  { id: 'photo', icon: ImageIcon, label: 'Photo' },
  { id: 'ui', icon: Monitor, label: 'UI/Web' },
  { id: 'illustration', icon: PenTool, label: 'Art' },
  { id: 'text', icon: Type, label: 'Text' },
];

export const UpscaleSettings: React.FC<UpscaleSettingsProps> = ({
  settings,
  onChange,
  onAnalyze,
  isAnalyzing,
  analysis,
  language
}) => {
  const isEn = language === 'en';
  const help = HELP_TEXT[language];
  const [activeTab, setActiveTab] = useState<'quick' | 'pro'>('quick');

  // Defensive defaults for enhancements object to prevent undefined access
  const enhancements = settings.enhancements ?? {
    sharpness: 50,
    denoise: 20,
    texture: 50,
    lighting: 30,
  };

  const update = (key: keyof SettingsType, value: any) => {
    onChange({ ...settings, mode: 'custom', [key]: value });
  };

  const updateEnhancement = (key: keyof SettingsType['enhancements'], value: number) => {
    onChange({
      ...settings,
      mode: 'custom',
      enhancements: { ...settings.enhancements, [key]: value }
    });
  };

  const applyAnalysis = () => {
    if (!analysis) return;
    const newSettings = { ...settings };
    newSettings.scale = analysis.recommendedScale;

    switch (analysis.type) {
      case 'Photo': newSettings.preset = 'photo'; break;
      case 'UI/Web': newSettings.preset = 'ui'; break;
      case 'Illustration': newSettings.preset = 'illustration'; break;
      case 'Text': newSettings.preset = 'text'; break;
      default: newSettings.preset = 'universal';
    }
    onChange(newSettings);
  };

  return (
    <div className="space-y-6">

      {/* 1. Analysis Trigger */}
      <div className="flex items-center justify-between bg-blue-50/50 p-2 rounded-xl border border-blue-100">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-blue-700 px-2">{isEn ? 'Smart Engine' : 'المحرك الذكي'}</span>
          <InfoTooltip text={help.upscale_analyze} className="text-blue-400 hover:text-blue-600" />
        </div>
        <Button
          variant="ghost"
          onClick={onAnalyze}
          isLoading={isAnalyzing}
          className="h-8 text-xs bg-white border border-blue-200 text-blue-700 hover:bg-blue-50"
        >
          <FileSearch size={14} className="mr-1" />
          {isEn ? 'Analyze Image' : 'تحليل الصورة'}
        </Button>
      </div>

      {/* Analysis Apply Prompt */}
      {analysis && settings.mode === 'auto' && (
        <div className="bg-green-50 p-3 rounded-xl border border-green-100 flex justify-between items-center animate-fade-in">
          <span className="text-xs text-green-800">
            {isEn ? `Detected ${analysis.type}. Apply recommended settings?` : `تم اكتشاف ${analysis.type}. تطبيق الإعدادات؟`}
          </span>
          <PrimaryActionButton
            onClick={applyAnalysis}
            size="sm"
            className="text-xs px-3 py-1"
          >
            {isEn ? 'Apply' : 'تطبيق'}
          </PrimaryActionButton>
        </div>
      )}

      {/* 2. Scale Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
          {isEn ? 'Target Scale' : 'هدف التكبير'}
          <InfoTooltip text={help.upscale_scale} />
        </label>
        <div className="flex gap-2">
          {['2x', '4x', '8x'].map((s) => (
            <button
              key={s}
              onClick={() => update('scale', s)}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all border ${settings.scale === s
                ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Preset Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
          {isEn ? 'Content Type' : 'نوع المحتوى'}
          <InfoTooltip text={help.upscale_preset} />
        </label>
        <div className="grid grid-cols-5 gap-2">
          {PRESETS.map((p) => {
            const Icon = p.icon;
            const isActive = settings.preset === p.id;
            return (
              <button
                key={p.id}
                onClick={() => update('preset', p.id)}
                className={`flex flex-col items-center justify-center py-2 rounded-xl transition-all border ${isActive
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'
                  }`}
                title={p.label}
              >
                <Icon size={18} className="mb-1" />
                <span className="text-[10px] font-medium">{p.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Advanced Controls Tabs */}
      <div className="border-t border-gray-100 pt-4">
        <div className="flex bg-gray-100 p-1 rounded-lg mb-4">
          <button
            onClick={() => setActiveTab('quick')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'quick' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'}`}
          >
            {isEn ? 'Quick Adjust' : 'تعديل سريع'}
          </button>
          <button
            onClick={() => setActiveTab('pro')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'pro' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'}`}
          >
            {isEn ? 'Pro Controls' : 'تحكم متقدم'}
          </button>
        </div>

        {activeTab === 'quick' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className={settings.artifactGuard ? "text-green-500" : "text-gray-400"} />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-800 flex items-center gap-2">
                    {isEn ? 'Artifact Guard' : 'حماية التشوه'}
                    <InfoTooltip text={help.upscale_artifact} />
                  </span>
                  <span className="text-[10px] text-gray-400">{isEn ? 'Prevent halos & noise' : 'منع الهالات والضوضاء'}</span>
                </div>
              </div>
              <div
                onClick={() => update('artifactGuard', !settings.artifactGuard)}
                className={`w-10 h-6 rounded-full p-1 cursor-pointer transition-colors ${settings.artifactGuard ? 'bg-green-500' : 'bg-gray-200'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${settings.artifactGuard ? 'translate-x-4' : ''}`} />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5 animate-fade-in">
            {[
              { key: 'sharpness', label: isEn ? 'Sharpness' : 'الحدة' },
              { key: 'denoise', label: isEn ? 'Denoise' : 'إزالة الضوضاء' },
              { key: 'texture', label: isEn ? 'Texture Boost' : 'تعزيز النسيج' },
              { key: 'lighting', label: isEn ? 'Lighting Fix' : 'إصلاح الإضاءة' },
            ].map((ctrl) => (
              <div key={ctrl.key} className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600 font-medium">{ctrl.label}</span>
                  <span className="text-gray-400">{enhancements[ctrl.key as keyof typeof enhancements]}%</span>
                </div>
                <input
                  type="range" min="0" max="100"
                  value={enhancements[ctrl.key as keyof typeof enhancements]}
                  onChange={(e) => updateEnhancement(ctrl.key as any, Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};