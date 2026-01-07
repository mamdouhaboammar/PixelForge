/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React, { useEffect, useState } from 'react';
import { useDirectorStore } from '../../store/director.store';
import { StrategyEngine } from '../../ai/StrategyEngine';
import { Loader2, ArrowRight, ArrowLeft, RefreshCw, Star, Target, Zap, Ban } from 'lucide-react';

interface Props {
    onNext: () => void;
    onBack: () => void;
}

export const StrategyDashboard: React.FC<Props> = ({ onNext, onBack }) => {
    const { session, setStrategy } = useDirectorStore();
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        // Auto-generate if not exists
        if (!session.strategy && session.brief.analysis) {
            handleGenerate();
        }
    }, []);

    const handleGenerate = async () => {
        if (!session.brief.analysis) return;

        setIsGenerating(true);
        try {
            const strategy = await StrategyEngine.generateStrategy(
                session.brief.rawText,
                session.brief.analysis
            );
            setStrategy(strategy);
        } catch (error) {
            console.error('Strategy generation failed', error);
        } finally {
            setIsGenerating(false);
        }
    };

    if (isGenerating) {
        return (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
                <div className="relative">
                    <div className="absolute inset-0 bg-purple-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                    <Loader2 className="animate-spin text-purple-400 relative z-10" size={48} />
                </div>
                <div className="text-center space-y-2">
                    <h3 className="text-xl font-bold text-white">Developing Creative Strategy...</h3>
                    <p className="text-gray-400">Defining core concept, visual language, and themes.</p>
                </div>
            </div>
        );
    }

    if (!session.strategy) return null;

    return (
        <div className="h-full flex flex-col max-w-6xl mx-auto animate-in fade-in duration-500">
            {/* Disclaimer / Controls */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">Creative Direction</h2>
                    <p className="text-muted-foreground">The strategic north star for this project.</p>
                </div>
                <button
                    onClick={handleGenerate}
                    className="flex items-center space-x-2 px-4 py-2 bg-surface-200 hover:bg-surface-300 rounded-lg text-sm text-foreground transition-colors"
                >
                    <RefreshCw size={14} />
                    <span>Regenerate Strategy</span>
                </button>
            </div>

            {/* Core Idea Card */}
            <div className="bg-gradient-to-br from-purple-900/40 to-indigo-900/40 border border-purple-500/30 rounded-2xl p-8 mb-8 text-center relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-indigo-500"></div>

                <div className="relative z-10 space-y-4">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-purple-300 text-xs font-bold uppercase tracking-wider">
                        <Star size={12} className="text-purple-400 bg-current" fill="currentColor" />
                        <span>Core Concept</span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                        "{session.strategy.coreIdea.headline}"
                    </h1>

                    <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
                        {session.strategy.coreIdea.description}
                    </p>
                </div>
            </div>

            {/* Supporting Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Visual Language */}
                <div className="bg-surface-100 border border-border rounded-xl p-6 hover:border-primary-500/50 transition-colors">
                    <div className="flex items-center space-x-3 mb-4 text-primary-600">
                        <Target size={20} />
                        <h3 className="font-bold uppercase tracking-wider text-sm">Visual Language</h3>
                    </div>
                    <div className="space-y-4">
                        <div className="text-lg font-semibold text-foreground">{session.strategy.visualLanguage.style}</div>
                        <div className="flex flex-wrap gap-2">
                            {session.strategy.visualLanguage.keywords.map(k => (
                                <span key={k} className="px-2 py-1 bg-primary-100 text-primary-700 border border-primary-200 rounded-md text-xs">
                                    {k}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Differentiation */}
                <div className="bg-surface-100 border border-border rounded-xl p-6 hover:border-primary-500/50 transition-colors">
                    <div className="flex items-center space-x-3 mb-4 text-emerald-600">
                        <Zap size={20} />
                        <h3 className="font-bold uppercase tracking-wider text-sm">Differentiation</h3>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-sm">
                        {session.strategy.differentiation}
                    </p>
                    <div className="mt-4 pt-4 border-t border-border">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">Key Themes</h4>
                        <ul className="space-y-1">
                            {session.strategy.themes.map(t => (
                                <li key={t} className="flex items-center space-x-2 text-sm text-foreground">
                                    <span className="w-1 h-1 bg-emerald-500 rounded-full"></span>
                                    <span>{t}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* What to Avoid */}
                <div className="bg-surface-100 border border-border rounded-xl p-6 hover:border-primary-500/50 transition-colors">
                    <div className="flex items-center space-x-3 mb-4 text-red-600">
                        <Ban size={20} />
                        <h3 className="font-bold uppercase tracking-wider text-sm">To Avoid</h3>
                    </div>
                    <ul className="space-y-2">
                        {session.strategy.avoid.map((item, i) => (
                            <li key={i} className="flex items-start space-x-2 text-sm text-muted-foreground group">
                                <span className="text-red-500 group-hover:text-red-600 transition-colors">×</span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between pt-4 border-t border-border">
                <button
                    onClick={onBack}
                    className="px-6 py-3 text-muted-foreground hover:text-foreground hover:bg-surface-100 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                    <ArrowLeft size={18} />
                    <span>Back to Brief</span>
                </button>

                <button
                    onClick={onNext}
                    className="px-8 py-3 bg-primary-600 text-white hover:bg-primary-700 rounded-full font-bold shadow-lg flex items-center space-x-3 transition-transform hover:scale-105"
                >
                    <span>Generate Moodboard</span>
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
};
