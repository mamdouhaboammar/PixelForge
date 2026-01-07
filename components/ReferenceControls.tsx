/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { ReferenceSettings, Language } from '../types';
import { Sparkles, Layout, Palette, Lightbulb, Wand2, RefreshCw } from 'lucide-react';
import { Button, InfoTooltip } from '../ui/components';
import { HELP_TEXT } from '../constants';

interface ReferenceControlsProps {
  settings: ReferenceSettings;
  onChange: (settings: ReferenceSettings) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  detectedStyle: string | null;
  language: Language;
}

export const ReferenceControls: React.FC<ReferenceControlsProps> = ({
  settings,
  onChange,
  onAnalyze,
  isAnalyzing,
  detectedStyle,
  language
}) => {
  const isEn = language === 'en';
  const help = HELP_TEXT[language];

  const updateSetting = (key: keyof ReferenceSettings, value: any) => {
    onChange({ ...settings, [key]: value });
  };

  const Slider = ({ label, value, icon: Icon, helpKey }: any) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-sm">
        <div className="flex items-center gap-2 text-text-main font-medium">
          <Icon size={14} className="text-purple-500" />
          <span>{label}</span>
          {helpKey && <InfoTooltip text={helpKey} />}
        </div>
        <span className="text-text-muted text-xs bg-purple-50 px-2 py-0.5 rounded-md font-mono text-purple-700">
          {value}%
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => updateSetting(label === (isEn ? "Creativity" : "الإبداع") ? 'creativity' : label === (isEn ? "Style Influence" : "تأثير النمط") ? 'styleInfluence' : 'structureRetention', Number(e.target.value))}
        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:accent-purple-600 transition-all"
      />
    </div>
  );

  return (
    <div className="space-y-8">

      {/* Mood Detector */}
      <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-purple-900 flex items-center gap-2">
            <Sparkles size={16} />
            {isEn ? "AI Mood Detector" : "كاشف المزاج الذكي"}
          </h3>
          <Button
            variant="ghost"
            onClick={onAnalyze}
            isLoading={isAnalyzing}
            className="text-xs py-1 px-3 h-8 bg-white text-purple-700 hover:text-purple-900"
          >
            {isEn ? "Analyze Image" : "تحليل الصورة"}
          </Button>
        </div>
        {detectedStyle ? (
          <p className="text-xs text-purple-800 leading-relaxed italic bg-white/50 p-2 rounded-lg border border-purple-100/50">
            "{detectedStyle}"
          </p>
        ) : (
          <p className="text-xs text-purple-400">
            {isEn ? "Upload an image and click analyze to detect style." : "ارفع صورة واضغط تحليل لاكتشاف النمط."}
          </p>
        )}
      </div>

      {/* Main Mode */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
          {isEn ? 'Generation Mode' : 'وضع التوليد'}
        </label>
        <div className="grid grid-cols-3 gap-2">
          {['preservation', 'remix', 'abstract'].map((m) => (
            <button
              key={m}
              onClick={() => updateSetting('mode', m)}
              className={`py-2 px-1 rounded-xl text-xs font-medium transition-all border ${settings.mode === m
                  ? 'border-purple-500 bg-purple-500 text-white shadow-md shadow-purple-200'
                  : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
                }`}
            >
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-6">
        <Slider
          label={isEn ? "Creativity" : "الإبداع"}
          value={settings.creativity}
          icon={Wand2}
          helpKey={help.ref_creativity}
        />
        <Slider
          label={isEn ? "Style Influence" : "تأثير النمط"}
          value={settings.styleInfluence}
          icon={Palette}
          helpKey={help.ref_style_inf}
        />
        <Slider
          label={isEn ? "Structure Retention" : "الحفاظ على الهيكل"}
          value={settings.structureRetention}
          icon={Layout}
          helpKey="How much of the original shapes and edges to keep."
        />
      </div>

      {/* Lighting Chips */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-2">
          <Lightbulb size={14} />
          {isEn ? 'Lighting Mood' : 'مود الإضاءة'}
        </label>
        <div className="flex flex-wrap gap-2">
          {['soft', 'dramatic', 'natural', 'studio'].map(l => (
            <button
              key={l}
              onClick={() => updateSetting('lighting', l)}
              className={`px-3 py-1.5 rounded-full text-xs transition-all border ${settings.lighting === l
                  ? 'bg-purple-100 border-purple-300 text-purple-800 font-medium'
                  : 'bg-transparent border-gray-200 text-gray-500 hover:border-purple-200'
                }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Prompt */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-text-muted uppercase tracking-wider">
          {isEn ? 'Additional Prompt' : 'وصف إضافي'}
        </label>
        <textarea
          className="w-full text-sm p-3 rounded-xl border border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none resize-none h-20"
          placeholder={isEn ? "Add specific details like 'cyberpunk colors'..." : "أضف تفاصيل محددة..."}
          value={settings.customPrompt}
          onChange={(e) => updateSetting('customPrompt', e.target.value)}
        />
      </div>

    </div>
  );
};