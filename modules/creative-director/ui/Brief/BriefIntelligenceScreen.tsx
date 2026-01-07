/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React, { useState, useEffect, useCallback } from 'react';
import { useDirectorStore } from '../../store/director.store';
import { AestheticPatternMiner, UserPreferenceProfile } from '../../memory/AestheticPatternMiner';
import { Loader2, ArrowRight, MessageSquare, AlertTriangle, Sparkles, Plus } from 'lucide-react';
import { useEventBus, useEventSubscription } from '../../../../hooks/useEventBus';
import { DirectorEventTypes } from '../../events/director.events';

interface Props {
    onNext?: () => void;
}

export const BriefIntelligenceScreen: React.FC<Props> = ({ onNext }) => {
    const { session, updateBriefText, addClarification, answerClarification, setBriefAnalysis } = useDirectorStore();
    const { emit } = useEventBus();

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [questionsGenerated, setQuestionsGenerated] = useState(false);
    const [suggestions, setSuggestions] = useState<UserPreferenceProfile | null>(null);

    // Load suggestions on mount
    useEffect(() => {
        AestheticPatternMiner.minePreferences().then(setSuggestions);
    }, []);

    // Subscribe to started event
    useEventSubscription(DirectorEventTypes.ClarificationStarted, () => {
        setIsAnalyzing(true);
    }, []);

    // Subscribe to completion event
    useEventSubscription(DirectorEventTypes.ClarificationCompleted, (event: any) => {
        setIsAnalyzing(false);
        setQuestionsGenerated(true);

        const { questions, analysis } = event.payload || {};

        if (analysis) {
            setBriefAnalysis(analysis);
        }

        if (questions && session.brief.clarifications.length === 0) {
            questions.forEach((q: string) => addClarification(q, false));
        }
    }, [session.brief.clarifications.length, setBriefAnalysis, addClarification]);

    // Subscribe to failure event
    useEventSubscription(DirectorEventTypes.ClarificationFailed, (event: any) => {
        setIsAnalyzing(false);
        console.error('[BriefScreen] Analysis failed:', event.payload?.error);
    }, []);

    const handleAddSuggestion = (text: string) => {
        const newText = session.brief.rawText.trim()
            ? `${session.brief.rawText}\n\nStyle Preference: ${text}`
            : `Style Preference: ${text}`;
        updateBriefText(newText);
    };

    // Emit event instead of calling service directly
    const handleAnalyze = useCallback(() => {
        if (session.brief.rawText.trim().length < 10) return;

        emit(DirectorEventTypes.BriefSubmitted, {
            sessionId: session.id,
            brief: session.brief.rawText,
        });
    }, [emit, session.id, session.brief.rawText]);

    const allQuestionsAnswered = session.brief.clarifications.every(c => !!c.answer);
    const readyToProceed = !!session.brief.analysis && allQuestionsAnswered;

    return (
        <div className="flex flex-col h-full max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 p-6">
            {/* Header Section */}
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-foreground">Let's start with your vision</h2>
                <p className="text-muted-foreground">Tell me about the brand, the product, or the campaign. I'll help clarify the details.</p>
            </div>

            {/* Smart Suggestions (Memory Layer) */}
            {suggestions && suggestions.favoriteStyles.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 animate-in fade-in duration-700">
                    <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center mr-2">
                        <Sparkles size={12} className="mr-1" />
                        Suggested for you
                    </span>
                    {suggestions.favoriteStyles.slice(0, 3).map(style => (
                        <button
                            key={style.style}
                            onClick={() => handleAddSuggestion(style.style)}
                            className="flex items-center space-x-1 px-3 py-1 bg-primary-100 hover:bg-primary-200 border border-primary-200 rounded-full text-xs text-primary-700 transition-colors"
                        >
                            <Plus size={10} />
                            <span>{style.style}</span>
                        </button>
                    ))}
                    {suggestions.topKeywords.slice(0, 3).map(kw => (
                        <button
                            key={kw.word}
                            onClick={() => handleAddSuggestion(kw.word)}
                            className="flex items-center space-x-1 px-3 py-1 bg-surface-200 hover:bg-surface-300 border border-border rounded-full text-xs text-foreground transition-colors"
                        >
                            <Plus size={10} />
                            <span>{kw.word}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* Input Section */}
            <div className="space-y-4">
                <div className="relative">
                    <textarea
                        value={session.brief.rawText}
                        onChange={(e) => updateBriefText(e.target.value)}
                        placeholder="e.g., A luxury coffee brand called 'Aurum' targeting young professionals. We need a minimalist, dark-themed campaign for our new cold brew launch..."
                        className="w-full h-40 bg-white dark:bg-gray-900 border border-border rounded-xl p-6 text-lg text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all resize-none shadow-sm"
                    />
                    <div className="absolute bottom-4 right-4 text-xs text-muted-foreground">
                        {session.brief.rawText.length} chars
                    </div>
                </div>

                {!questionsGenerated && (
                    <button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing || session.brief.rawText.length < 10}
                        className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl font-medium text-white shadow-lg shadow-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="animate-spin" size={20} />
                                <span>Analyzing Brief...</span>
                            </>
                        ) : (
                            <>
                                <MessageSquare size={20} />
                                <span>Analyze & Clarify</span>
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Analysis Results */}
            {session.brief.analysis && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="bg-surface-100 border border-border rounded-xl p-5 space-y-3">
                        <h3 className="text-sm uppercase tracking-wider text-muted-foreground font-semibold">Detected Intent</h3>
                        <p className="text-foreground font-medium">{session.brief.analysis.intent}</p>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <span className="px-2 py-0.5 rounded bg-surface-200 border border-border">{session.brief.analysis.brandArchetype}</span>
                            <span className="px-2 py-0.5 rounded bg-surface-200 border border-border">{session.brief.analysis.emotionalTone}</span>
                        </div>
                    </div>

                    <div className="bg-surface-100 border border-border rounded-xl p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm uppercase tracking-wider text-muted-foreground font-semibold">Ambiguity Check</h3>
                            <span className={`text-sm font-bold ${session.brief.analysis.ambiguityScore > 50 ? 'text-yellow-400' : 'text-green-400'}`}>
                                {session.brief.analysis.ambiguityScore}% Ambiguity
                            </span>
                        </div>
                        {session.brief.analysis.risks.length > 0 && (
                            <ul className="space-y-1">
                                {session.brief.analysis.risks.map((risk, i) => (
                                    <li key={i} className="flex items-start space-x-2 text-sm text-yellow-200/80">
                                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                                        <span>{risk}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}

            {/* Clarification Questions */}
            {questionsGenerated && session.brief.clarifications.length > 0 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                    <div className="flex items-center space-x-2 text-primary-600">
                        <MessageSquare size={18} />
                        <h3 className="font-semibold">Clarification Questions</h3>
                    </div>

                    <div className="space-y-4">
                        {session.brief.clarifications.map((item, index) => (
                            <div key={item.id} className="bg-surface-50 border border-border rounded-lg p-4 transition-all focus-within:ring-2 focus-within:ring-primary-500/30">
                                <p className="text-sm text-foreground mb-3 font-medium">
                                    {index + 1}. {item.question}
                                </p>
                                <input
                                    type="text"
                                    value={item.answer || ''}
                                    onChange={(e) => answerClarification(item.id, e.target.value)}
                                    placeholder="Type your answer..."
                                    className="w-full bg-white border border-input rounded-md px-4 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary-500 transition-colors"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Next Action */}
            {readyToProceed && onNext && (
                <div className="fixed bottom-8 right-8 animate-in zoom-in duration-300">
                    <button
                        onClick={onNext}
                        className="px-8 py-4 bg-primary-600 text-white hover:bg-primary-700 rounded-full font-bold shadow-2xl shadow-primary-900/20 flex items-center space-x-3 transition-transform hover:scale-105 active:scale-95"
                    >
                        <span>Generate Strategy</span>
                        <ArrowRight size={20} />
                    </button>
                </div>
            )}
        </div>
    );
};
