/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { ImageAnalysis, Language } from '../types';
import { Activity, ShieldCheck, AlertTriangle, ZoomIn, ScanSearch } from 'lucide-react';
import { motion } from 'framer-motion';

interface QualityAnalyzerProps {
  analysis: ImageAnalysis | null;
  isAnalyzing: boolean;
  language: Language;
}

export const QualityAnalyzer: React.FC<QualityAnalyzerProps> = ({ analysis, isAnalyzing, language }) => {
  const isEn = language === 'en';

  if (isAnalyzing) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-blue-100 shadow-sm animate-pulse">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-blue-100"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-100 rounded w-1/3"></div>
            <div className="h-3 bg-gray-100 rounded w-1/2"></div>
          </div>
        </div>
        <div className="space-y-3">
            <div className="h-2 bg-gray-100 rounded-full w-full"></div>
            <div className="h-2 bg-gray-100 rounded-full w-4/5"></div>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-5 border border-blue-100 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between">
         <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <Activity size={16} className="text-blue-600" />
            {isEn ? "Technical Analysis" : "التحليل التقني"}
         </h4>
         <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100">
             {analysis.type}
         </span>
      </div>

      <div className="space-y-3">
          {/* Quality Score Bar */}
          <div>
              <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500">{isEn ? "Sharpness Score" : "درجة الحدة"}</span>
                  <span className="font-bold text-gray-800">{analysis.qualityScore}/100</span>
              </div>
              <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-400 via-yellow-400 to-green-500 transition-all duration-1000" 
                    style={{ width: `${analysis.qualityScore}%` }}
                  />
              </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                  <span className="text-gray-400 block mb-1">{isEn ? "Noise Profile" : "ملف الضوضاء"}</span>
                  <div className="flex items-center gap-1 font-semibold text-gray-700">
                      {analysis.noiseLevel === 'High' && <AlertTriangle size={12} className="text-red-500" />}
                      {analysis.noiseLevel}
                  </div>
              </div>
              <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                  <span className="text-gray-400 block mb-1">{isEn ? "Artifacts" : "التشوهات"}</span>
                  <div className="flex items-center gap-1 font-semibold text-gray-700">
                      {analysis.compressionArtifacts === 'Severe' && <ScanSearch size={12} className="text-red-500" />}
                      {analysis.compressionArtifacts}
                  </div>
              </div>
          </div>
      </div>
      
      <div className="bg-blue-50 p-3 rounded-xl flex gap-3 items-start border border-blue-100">
         <ShieldCheck size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
         <div className="space-y-1">
             <p className="text-xs font-bold text-blue-800 uppercase tracking-wide">Engineer's Note</p>
             <p className="text-xs text-blue-800 leading-relaxed">
                 {analysis.reasoning}
             </p>
         </div>
      </div>

    </motion.div>
  );
};
