/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { BenchmarkResult, Language } from '../types';
import { Clock, BarChart3, Maximize } from 'lucide-react';
import { motion } from 'framer-motion';

interface BenchmarkPanelProps {
  result: BenchmarkResult;
  language: Language;
}

export const BenchmarkPanel: React.FC<BenchmarkPanelProps> = ({ result, language }) => {
  const isEn = language === 'en';
  
  return (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-4 grid grid-cols-3 gap-2"
    >
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
            <Clock size={16} className="mx-auto text-gray-400 mb-1" />
            <div className="text-xs text-gray-500">{isEn ? "Time" : "الوقت"}</div>
            <div className="text-sm font-bold text-gray-800">{(result.processingTimeMs / 1000).toFixed(1)}s</div>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
            <Maximize size={16} className="mx-auto text-gray-400 mb-1" />
            <div className="text-xs text-gray-500">{isEn ? "Res" : "الدقة"}</div>
            <div className="text-sm font-bold text-gray-800">{result.finalResolution || '4K'}</div>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-center">
            <BarChart3 size={16} className="mx-auto text-gray-400 mb-1" />
            <div className="text-xs text-gray-500">{isEn ? "Improvement" : "التحسن"}</div>
            <div className="text-sm font-bold text-green-600">+{result.improvementScore || 0}%</div>
        </div>
    </motion.div>
  );
};
