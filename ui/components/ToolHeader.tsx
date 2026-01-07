/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module ToolHeader
 * @responsibility Reusable header for tool workspaces
 * @owner LegacyRefactorTeam
 */

import React from 'react';
import { ArrowLeft, MessageSquare, PanelRightOpen } from 'lucide-react';
import { Language } from '../../types';
import { UI_TEXT } from '../../constants';

interface ToolHeaderProps {
    title: string;
    language: Language;
    onBack: () => void;
    showAssistant: boolean;
    onToggleAssistant: () => void;
}

export const ToolHeader: React.FC<ToolHeaderProps> = ({ title, language, onBack, showAssistant, onToggleAssistant }) => {
    const text = UI_TEXT[language] || UI_TEXT['en'];
    const isEn = language === 'en';

    return (
        <div className="mb-6 flex items-center justify-between relative z-30">
            <div className="flex items-center gap-4">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-text-muted hover:text-text-main transition-colors font-medium"
                >
                    <ArrowLeft size={20} />
                    {text.back}
                </button>
                <div className="h-6 w-px bg-gray-200" />
                <h2 className="text-xl font-bold text-text-main">{title}</h2>
            </div>

            <button
                onClick={onToggleAssistant}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${showAssistant
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-purple-500/20'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                    }`}
            >
                {showAssistant ? <PanelRightOpen size={18} /> : <MessageSquare size={18} />}
                {isEn ? "AI Assistant" : "المساعد الذكي"}
            </button>
        </div>
    );
};
