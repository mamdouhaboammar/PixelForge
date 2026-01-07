/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useRef } from 'react';
import { EnhancerSettings, EnhancerAnalysis, Language } from '../types';
import { Sliders, Sun, Contrast, Droplet, Thermometer, User, Zap, Image as ImageIcon, X, Wand2, Activity, Palette, Eye, Aperture, Layers } from 'lucide-react';
import { Button, InfoTooltip } from '../ui/components';
import { PrimaryActionButton } from '../ui/components/PrimaryActionButton';
import { HELP_TEXT } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface EnhancerControlsProps {
  settings: EnhancerSettings;
  onChange: (settings: EnhancerSettings) => void;
  language: Language;
  analysis?: EnhancerAnalysis | null;
  isAnalyzing?: boolean;
}

const PRESETS = [
  { id: 'editorial', labelEn: 'Editorial', labelAr: 'مجلة', icon: User },
  { id: 'cinematic', labelEn: 'Cinematic', labelAr: 'سينمائي', icon: Aperture },
  { id: 'nature', labelEn: 'Nature', labelAr: 'طبيعة', icon: Sun },
  { id: 'portrait', labelEn: 'Portrait', labelAr: 'بورتريه', icon: User },
];

export const EnhancerControls: React.FC<EnhancerControlsProps> = ({ settings, onChange, language, analysis, isAnalyzing }) => {
  const isEn = language === 'en';
  const help = HELP_TEXT[language];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateSetting = (key: keyof EnhancerSettings, value: any) => {
    onChange({ ...settings, [key]: value });
  };

  const handleStyleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSetting('styleReference', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAutoEnhance = () => {
    // Logic for auto-enhance: Sets modest improvements
    // In a real app, these values would come dynamically from the analysis recommendations
    onChange({
      ...settings,
      exposure: 10,
      contrast: 15,
      clarity: 20,
      vibrance: 15,
      sharpness: 25,
      autoEnhance: true,
      preset: 'manual'
    });
  };

  const SliderControl = ({
    icon: Icon,
    label,
    value,
    min,
    max,
    settingKey,
    helpText
  }: { icon: any, label: string, value: number, min: number, max: number, settingKey: keyof EnhancerSettings, helpText: string }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm">
        <div className="flex items-center gap-2 text-gray-700 font-medium text-xs">
          <Icon size={12} className="text-gray-400" />
          <span>{label}</span>
          <InfoTooltip text={helpText} />
        </div>
        <span className="text-gray-400 text-[10px] bg-gray-50 px-1.5 py-0.5 rounded font-mono">
          {value > 0 ? `+${value}` : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => updateSetting(settingKey, Number(e.target.value))}
        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600 hover:accent-blue-700 transition-all"
      />
    </div>
  );

  return (
    <div className="space-y-6">

      {/* 1. AI Scene Analyzer Panel */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-100 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-3 relative z-10">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white rounded-lg shadow-sm text-blue-600">
              <Activity size={16} />
            </div>
            <h3 className="font-bold text-sm text-blue-900">{isEn ? "AI Scene Analyzer" : "محلل المشهد الذكي"}</h3>
            <InfoTooltip text={help.enhance_analyze} className="text-blue-500" />
          </div>
          {isAnalyzing && (
            <span className="text-xs text-blue-500 animate-pulse font-medium">{isEn ? "Scanning..." : "جاري المسح..."}</span>
          )}
        </div>

        {isAnalyzing ? (
          <div className="space-y-2 relative z-10">
            <div className="h-2 bg-blue-200/50 rounded-full w-full animate-pulse"></div>
            <div className="h-2 bg-blue-200/50 rounded-full w-2/3 animate-pulse"></div>
          </div>
        ) : analysis ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3 relative z-10">
            <div className="flex flex-wrap gap-2">
              <span className="text-[10px] font-bold bg-white text-blue-700 px-2 py-1 rounded border border-blue-100 shadow-sm">{analysis.sceneType}</span>
              <span className={`text-[10px] font-bold bg-white px-2 py-1 rounded border shadow-sm ${analysis.lightingCondition === 'Balanced' ? 'text-green-600 border-green-100' : 'text-amber-600 border-amber-100'}`}>{analysis.lightingCondition}</span>
              <span className="text-[10px] font-bold bg-white text-purple-600 px-2 py-1 rounded border border-purple-100 shadow-sm">{analysis.colorTemp}</span>
            </div>
            <p className="text-xs text-blue-800 leading-relaxed italic bg-white/50 p-2 rounded-lg border border-blue-50">
              "{analysis.reasoning}"
            </p>
            <div className="flex justify-end">
              <PrimaryActionButton
                onClick={handleAutoEnhance}
                size="sm"
                leftIcon={<Wand2 size={12} />}
                className="text-xs px-3 py-1.5"
              >
                {isEn ? "Auto Fix" : "إصلاح تلقائي"}
              </PrimaryActionButton>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-2 relative z-10">
            <p className="text-xs text-blue-400">{isEn ? "Upload an image to activate scene intelligence." : "ارفع صورة لتفعيل الذكاء الاصطناعي."}</p>
          </div>
        )}

        {/* Decorative Background */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100/30 rounded-full blur-2xl -translate-y-10 translate-x-10 pointer-events-none"></div>
      </div>

      {/* 2. Smart Presets */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
          <Layers size={14} />
          {isEn ? 'Smart Looks' : 'أنماط ذكية'}
        </label>
        <div className="grid grid-cols-4 gap-2">
          {PRESETS.map((p) => {
            const isActive = settings.preset === p.id;
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                onClick={() => updateSetting('preset', p.id)}
                className={`flex flex-col items-center justify-center py-2.5 rounded-xl transition-all border ${isActive
                  ? 'bg-gray-800 border-gray-800 text-white shadow-lg'
                  : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
                  }`}
              >
                <Icon size={16} className={`mb-1.5 ${isActive ? 'text-blue-300' : 'text-gray-400'}`} />
                <span className="text-[10px] font-bold">{isEn ? p.labelEn : p.labelAr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Advanced Controls (Tabs or Sections) */}
      <div className="space-y-6 pt-2">

        {/* Light Section */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-amber-500">
            <Sun size={14} />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{isEn ? 'Light & Tone' : 'الإضاءة والتباين'}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
            <SliderControl icon={Sun} label={isEn ? "Exposure" : "التعرض"} value={settings.exposure} min={-100} max={100} settingKey="exposure" helpText={help.enhance_exposure} />
            <SliderControl icon={Contrast} label={isEn ? "Contrast" : "التباين"} value={settings.contrast} min={-100} max={100} settingKey="contrast" helpText={help.enhance_contrast} />
            <SliderControl icon={Wand2} label={isEn ? "Highlights" : "الإضاءة العالية"} value={settings.highlights} min={-100} max={100} settingKey="highlights" helpText="Recover details in bright areas" />
            <SliderControl icon={Droplet} label={isEn ? "Shadows" : "الظلال"} value={settings.shadows} min={-100} max={100} settingKey="shadows" helpText="Brighten dark areas without washing out image" />
          </div>
        </div>

        {/* Color Section */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-purple-500">
            <Palette size={14} />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{isEn ? 'Color Grading' : 'تدرج الألوان'}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
            <SliderControl icon={Thermometer} label={isEn ? "Temp" : "الحرارة"} value={settings.temperature} min={-100} max={100} settingKey="temperature" helpText={help.enhance_temp} />
            <SliderControl icon={Palette} label={isEn ? "Tint" : "الصبغة"} value={settings.tint} min={-100} max={100} settingKey="tint" helpText="Adjust green/magenta balance" />
            <SliderControl icon={Droplet} label={isEn ? "Vibrance" : "الحيوية"} value={settings.vibrance} min={-100} max={100} settingKey="vibrance" helpText={help.enhance_vibrance} />
            <SliderControl icon={Droplet} label={isEn ? "Saturation" : "التشبع"} value={settings.saturation} min={-100} max={100} settingKey="saturation" helpText="Intensity of all colors equally" />
          </div>
        </div>

        {/* Detail Section */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-cyan-500">
            <Eye size={14} />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{isEn ? 'Detail & FX' : 'التفاصيل'}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
            <SliderControl icon={Zap} label={isEn ? "Clarity" : "الوضوح"} value={settings.clarity} min={0} max={100} settingKey="clarity" helpText={help.enhance_clarity} />
            <SliderControl icon={Activity} label={isEn ? "Texture" : "الملمس"} value={settings.texture} min={0} max={100} settingKey="texture" helpText="Enhances surface details" />
            <SliderControl icon={Zap} label={isEn ? "Sharpness" : "الحدة"} value={settings.sharpness} min={0} max={100} settingKey="sharpness" helpText="Enhances edge contrast" />
            <SliderControl icon={Zap} label={isEn ? "Denoise" : "إزالة الضوضاء"} value={settings.noiseReduction} min={0} max={100} settingKey="noiseReduction" helpText="Reduces grain and digital noise" />
          </div>
        </div>

        {/* Style Transfer */}
        <div className="pt-2 border-t border-gray-100">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span>{isEn ? 'Style Match' : 'مطابقة النمط'}</span>
              <InfoTooltip text={help.enhance_style_ref} />
            </div>
            {settings.styleReference && <span className="text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded-full">Active</span>}
          </label>
          {!settings.styleReference ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-gray-200 rounded-xl p-3 flex items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 transition-all text-gray-400 hover:text-gray-600"
            >
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleStyleUpload} />
              <ImageIcon size={16} />
              <span className="text-xs font-medium">{isEn ? "Ref Image" : "صورة مرجع"}</span>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-gray-200 h-20 group">
              <img src={settings.styleReference} alt="Style" className="w-full h-full object-cover" />
              <button
                onClick={() => updateSetting('styleReference', undefined)}
                className="absolute top-2 right-2 bg-white/90 p-1 rounded-full text-red-500 shadow-sm"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};