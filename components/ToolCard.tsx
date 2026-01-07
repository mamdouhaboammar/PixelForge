/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React from 'react';
import { ToolConfig, Language } from '../types';
import * as Icons from 'lucide-react';
import { motion } from 'framer-motion';
import { useARIA } from '../accessibility';

interface ToolCardProps {
  tool: ToolConfig;
  language: Language;
  onClick: (id: string) => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, language, onClick }) => {
  // Dynamically get icon
  const Icon = (Icons as any)[tool.icon] || Icons.HelpCircle;
  const name = language === 'en' ? tool.nameEn : tool.nameAr;
  const description = language === 'en' ? tool.descriptionEn : tool.descriptionAr;

  const aria = useARIA({
      label: `${name} - ${description}`,
      onClick: () => onClick(tool.id)
  });

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={aria.onClick}
      onKeyDown={aria.onKeyDown}
      tabIndex={aria.tabIndex}
      role={aria.role}
      aria-label={aria['aria-label']}
      className="bg-surface rounded-2xl p-6 shadow-sm border border-gray-100 cursor-pointer group hover:shadow-lg transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-300"
    >
      <div className="h-12 w-12 rounded-xl bg-blue-50 text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
        <Icon size={24} />
      </div>
      <h3 className="text-lg font-bold text-text-main mb-2">
        {name}
      </h3>
      <p className="text-sm text-text-muted leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
};
