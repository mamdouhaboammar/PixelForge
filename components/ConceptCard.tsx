/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { Concept, Language } from '../types';
import { Palette, Layers, Sparkles, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface ConceptCardProps {
  concept: Concept;
  language: Language;
  onGenerateVisual: (prompt: string, type: 'logo' | 'hero' | 'packaging' | 'moodboard') => void;
  isLoadingVisual: boolean;
}

export const ConceptCard: React.FC<ConceptCardProps> = ({ concept, language, onGenerateVisual, isLoadingVisual }) => {
  const isEn = language === 'en';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col gap-4 hover:shadow-md transition-shadow"
    >
      {/* Header */}
      <div>
        <h3 className="text-xl font-bold text-gray-900">{concept.name}</h3>
        <p className="text-sm text-gray-500 mt-1 leading-relaxed">{concept.description}</p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {concept.styleTags.map((tag, i) => (
          <span key={i} className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-md border border-gray-100">
            #{tag}
          </span>
        ))}
      </div>

      {/* Palette */}
      <div className="flex items-center gap-2">
        <Palette size={14} className="text-gray-400" />
        <div className="flex gap-1">
          {concept.colorPalette.map((color, i) => (
            <div 
              key={i} 
              className="w-6 h-6 rounded-full border border-gray-200 shadow-sm" 
              style={{ backgroundColor: color }} 
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Visuals Area */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
           <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Visual Assets</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
           {/* Moodboard / Main Visual */}
           <div className="col-span-2 relative aspect-[16/9] bg-gray-50 rounded-xl overflow-hidden border border-gray-100 group">
              {concept.visuals?.moodboard ? (
                  <img src={concept.visuals.moodboard} alt="Moodboard" className="w-full h-full object-cover" />
              ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                      <ImageIcon size={24} className="mb-2 opacity-50" />
                      <button 
                        onClick={() => onGenerateVisual(concept.visualPrompts.moodboard, 'moodboard')}
                        disabled={isLoadingVisual}
                        className="text-xs bg-white px-3 py-1.5 rounded-full shadow-sm text-blue-600 font-medium hover:bg-blue-50 transition-colors disabled:opacity-50"
                      >
                         {isLoadingVisual ? 'Generating...' : 'Generate Moodboard'}
                      </button>
                  </div>
              )}
           </div>

           {/* Quick Actions for other assets */}
           {(['logo', 'packaging'] as const).map(type => (
              <div key={type} className="relative aspect-square bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                  {concept.visuals?.[type] ? (
                      <img src={concept.visuals[type]} alt={type} className="w-full h-full object-cover" />
                  ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                          <button 
                            onClick={() => onGenerateVisual(concept.visualPrompts[type], type)}
                            disabled={isLoadingVisual}
                            className="text-[10px] bg-white px-2 py-1 rounded-full shadow-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-50"
                          >
                             {isLoadingVisual ? '...' : `Generate ${type.charAt(0).toUpperCase() + type.slice(1)}`}
                          </button>
                      </div>
                  )}
              </div>
           ))}
        </div>
      </div>

      {/* Rationale */}
      <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-50">
        <p className="text-xs text-blue-800 leading-relaxed italic">
          "{concept.rationale}"
        </p>
      </div>

    </motion.div>
  );
};
