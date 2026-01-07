/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState } from 'react';
import { TOOLS, UI_TEXT } from '../constants';
import { ToolCard } from '../components/ToolCard';
import { AppState, HistoryItem } from '../types';
import { motion } from 'framer-motion';
import { getHistoryFromDb } from '../services/db';
import { BrandConfig, getText } from '../branding';

interface DashboardProps {
  appState: AppState;
  onToolSelect: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ appState, onToolSelect }) => {
  const text = UI_TEXT[appState.language];
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const loadHistory = async () => {
      const items = await getHistoryFromDb();
      setHistory(items);
    };
    loadHistory();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <motion.h1
          className="text-4xl md:text-5xl font-extrabold text-text-main mb-4 tracking-tight"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          PixelForge <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Studio</span>
        </motion.h1>

        <motion.p
          className="text-text-muted text-lg max-w-2xl mx-auto mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {getText(BrandConfig.heroMessage, appState.language)}
        </motion.p>

        <motion.div
          className="flex items-center justify-center gap-3 flex-wrap"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full flex items-center gap-1">
            ⚙️ {appState.language === 'en' ? 'Powered by' : 'مدعوم بـ'} {BrandConfig.poweredBy}
          </span>
          <span className="px-3 py-1.5 bg-purple-50 text-purple-700 text-xs font-medium rounded-full flex items-center gap-1">
            💡 {appState.language === 'en' ? 'Inspired by' : 'مستوحى من'} {BrandConfig.inspiredBy}
          </span>
        </motion.div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {TOOLS.map((tool, index) => (
          <motion.div
            key={tool.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <ToolCard
              tool={tool}
              language={appState.language}
              onClick={onToolSelect}
            />
          </motion.div>
        ))}
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <div className="border-t border-gray-200 pt-10">
          <h2 className="text-2xl font-bold text-text-main mb-6">{text.history}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {history.slice(0, 12).map((item) => (
              <div key={item.id} className="group relative aspect-square rounded-xl overflow-hidden shadow-sm bg-gray-100 cursor-pointer border border-gray-100">
                <img src={item.generatedImage} alt="History" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-xs font-bold bg-white/20 px-2 py-1 rounded backdrop-blur-md uppercase tracking-wider">{item.toolId}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};