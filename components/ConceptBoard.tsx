/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState } from 'react';
import { ConceptSettings, Concept, Language } from '../types';
import { Orchestrator } from '../orchestrator/Orchestrator';
import { ConceptCard } from './ConceptCard';
import { Button } from '../ui/components';
import { Lightbulb, LayoutGrid, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface ConceptBoardProps {
    language: Language;
}

export const ConceptBoard: React.FC<ConceptBoardProps> = ({ language }) => {
    const [settings, setSettings] = useState<ConceptSettings>({
        prompt: '',
        conceptCount: 2,
        styleMode: 'balanced'
    });
    const [concepts, setConcepts] = useState<Concept[]>([]);
    const [isGeneratingConcepts, setIsGeneratingConcepts] = useState(false);
    const [visualLoadingState, setVisualLoadingState] = useState<{ [key: string]: boolean }>({});

    const isEn = language === 'en';

    const handleExpand = async () => {
        if (!settings.prompt.trim()) return;
        setIsGeneratingConcepts(true);
        setConcepts([]); // Clear previous
        try {
            const results = await Orchestrator.runConcepts(settings);
            setConcepts(results);

            // Auto-generate moodboards for the first 2 concepts
            results.slice(0, 2).forEach(c => handleGenerateVisual(c.id, c.visualPrompts.moodboard, 'moodboard'));

        } catch (e) {
            console.error(e);
        } finally {
            setIsGeneratingConcepts(false);
        }
    };

    const handleGenerateVisual = async (conceptId: string, prompt: string, type: 'logo' | 'hero' | 'packaging' | 'moodboard') => {
        const key = `${conceptId}-${type}`;
        setVisualLoadingState(prev => ({ ...prev, [key]: true }));

        try {
            let refinedPrompt = prompt;
            if (type === 'moodboard') refinedPrompt += " Create a cohesive moodboard collage showing textures, colors, and lifestyle imagery.";
            if (type === 'logo') refinedPrompt += " Create a high quality professional vector-style logo design on white background.";
            if (type === 'packaging') refinedPrompt += " Create a realistic 3D mockup of the packaging.";

            const imageUrl = await Orchestrator.runConceptVisual(refinedPrompt);

            setConcepts(prev => prev.map(c => {
                if (c.id === conceptId) {
                    return {
                        ...c,
                        visuals: {
                            ...c.visuals,
                            [type]: imageUrl
                        }
                    };
                }
                return c;
            }));
        } catch (e) {
            console.error(e);
        } finally {
            setVisualLoadingState(prev => ({ ...prev, [key]: false }));
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-6">
                <div className="bg-surface p-6 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2 mb-4 text-purple-600">
                        <Lightbulb size={24} />
                        <h3 className="font-bold text-lg">{isEn ? "Concept Input" : "إدخال الفكرة"}</h3>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-text-main">
                                {isEn ? "Describe your idea" : "صف فكرتك"}
                            </label>
                            <textarea
                                className="w-full p-4 rounded-xl border border-gray-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none resize-none text-sm min-h-[120px]"
                                placeholder={isEn ? "e.g., Modern coffee brand for minimalist lifestyle..." : "مثال: علامة تجارية للقهوة بأسلوب تبسيطي..."}
                                value={settings.prompt}
                                onChange={(e) => setSettings({ ...settings, prompt: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">{isEn ? "Count" : "العدد"}</label>
                                <select
                                    className="w-full p-2 rounded-lg border border-gray-200 text-sm bg-white"
                                    value={settings.conceptCount}
                                    onChange={(e) => setSettings({ ...settings, conceptCount: Number(e.target.value) })}
                                >
                                    <option value={2}>2 Concepts</option>
                                    <option value={3}>3 Concepts</option>
                                    <option value={4}>4 Concepts</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase">{isEn ? "Style" : "النمط"}</label>
                                <select
                                    className="w-full p-2 rounded-lg border border-gray-200 text-sm bg-white"
                                    value={settings.styleMode}
                                    onChange={(e) => setSettings({ ...settings, styleMode: e.target.value as any })}
                                >
                                    <option value="balanced">Balanced</option>
                                    <option value="creative">Creative</option>
                                    <option value="experimental">Experimental</option>
                                </select>
                            </div>
                        </div>

                        <Button
                            onClick={handleExpand}
                            isLoading={isGeneratingConcepts}
                            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/20"
                            disabled={!settings.prompt.trim()}
                        >
                            {isEn ? "Expand Concepts" : "توسيع المفاهيم"}
                        </Button>
                    </div>
                </div>

                <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 text-sm text-blue-800 leading-relaxed">
                    <p>
                        <strong>Pro Tip:</strong> {isEn
                            ? "This tool acts as a Creative Director. It will break down your idea into distinct visual directions (Logo, Palette, Mockups) automatically."
                            : "هذه الأداة تعمل كمدير إبداعي. ستقوم بتقسيم فكرتك إلى اتجاهات بصرية مميزة (شعار، ألوان، نماذج) تلقائياً."}
                    </p>
                </div>
            </div>

            <div className="lg:col-span-8">
                {isGeneratingConcepts ? (
                    <div className="h-[500px] flex flex-col items-center justify-center bg-surface rounded-[2rem] border border-gray-100 border-dashed">
                        <Loader2 size={40} className="text-purple-500 animate-spin mb-4" />
                        <p className="text-gray-500 animate-pulse">{isEn ? "Brainstorming concepts..." : "جاري استنباط المفاهيم..."}</p>
                    </div>
                ) : concepts.length > 0 ? (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                <LayoutGrid size={20} className="text-purple-600" />
                                {isEn ? "Concept Board" : "لوحة المفاهيم"}
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {concepts.map((concept) => (
                                <ConceptCard
                                    key={concept.id}
                                    concept={concept}
                                    language={language}
                                    onGenerateVisual={(p, t) => handleGenerateVisual(concept.id, p, t)}
                                    isLoadingVisual={visualLoadingState[`${concept.id}-moodboard`] || visualLoadingState[`${concept.id}-logo`] || visualLoadingState[`${concept.id}-packaging`] || false}
                                />
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="h-[500px] flex flex-col items-center justify-center bg-surface rounded-[2rem] border border-gray-100 border-dashed text-center p-8">
                        <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mb-4 text-purple-500">
                            <Lightbulb size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{isEn ? "Start Ideation" : "ابدأ التفكير"}</h3>
                        <p className="text-gray-500 max-w-md">
                            {isEn ? "Enter a prompt on the left to generate detailed design concepts." : "أدخل وصفاً على اليسار لتوليد مفاهيم تصميم مفصلة."}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};