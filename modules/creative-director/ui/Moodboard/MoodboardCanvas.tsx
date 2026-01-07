/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React, { useEffect, useState } from 'react';
import { useDirectorStore } from '../../store/director.store';
import { MoodboardIntelligence } from '../../ai/MoodboardIntelligence';
import { Loader2, RefreshCw, Palette, Layers, Sun, Type, Layout } from 'lucide-react';
import { MoodboardElement } from '../../core/types';

export const MoodboardCanvas: React.FC = () => {
    const { session, setMoodboard } = useDirectorStore();
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (!session.moodboard && session.strategy) {
            handleGenerate();
        }
    }, [session.strategy]);

    const handleGenerate = async () => {
        if (!session.strategy) return;

        setIsGenerating(true);
        try {
            const moodboard = await MoodboardIntelligence.generateMoodboard(session.strategy);
            setMoodboard(moodboard);
        } catch (error) {
            console.error('Moodboard generation failed', error);
        } finally {
            setIsGenerating(false);
        }
    };

    if (isGenerating) {
        return (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
                <div className="relative">
                    <div className="absolute inset-0 bg-pink-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                    <Loader2 className="animate-spin text-pink-400 relative z-10" size={48} />
                </div>
                <div className="text-center space-y-2">
                    <h3 className="text-xl font-bold text-foreground">Curating Visual Direction...</h3>
                    <p className="text-muted-foreground">Selecting colors, materials, and lighting.</p>
                </div>
            </div>
        );
    }

    if (!session.moodboard) return null;

    interface ElementCardProps {
        element: MoodboardElement;
        icon: React.ComponentType<{ size: number }>;
    }

    const ElementCard: React.FC<ElementCardProps> = ({ element, icon: Icon }) => (
        <div className="group bg-surface-100 border border-border rounded-lg p-4 hover:border-primary-500/50 transition-all flex flex-col justify-between h-full relative overflow-hidden">
            {element.category === 'COLOR' && (
                <div
                    className="absolute top-0 right-0 w-16 h-16 -mr-8 -mt-8 rounded-full opacity-50 blur-xl"
                    style={{ backgroundColor: element.value }}
                />
            )}

            <div className="space-y-3 relative z-10">
                <div className="flex items-center justify-between text-muted-foreground">
                    <div className="flex items-center space-x-2">
                        <Icon size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider">{element.category}</span>
                    </div>
                </div>

                <div>
                    <div className="flex items-center space-x-2 mb-1">
                        {element.category === 'COLOR' && (
                            <div
                                className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                                style={{ backgroundColor: element.value }}
                            />
                        )}
                        <h4 className="text-lg font-bold text-foreground leading-tight">{element.name}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">{element.value}</p>
                </div>

                <div className="pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground italic leading-relaxed">"{element.reason}"</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="h-full flex flex-col max-w-7xl mx-auto animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">Moodboard Direction</h2>
                    <p className="text-muted-foreground">Technical specifications for the visual system.</p>
                </div>
                <button
                    onClick={handleGenerate}
                    className="flex items-center space-x-2 px-4 py-2 bg-surface-200 hover:bg-surface-300 rounded-lg text-sm text-foreground transition-colors"
                >
                    <RefreshCw size={14} />
                    <span>Regenerate Specs</span>
                </button>
            </div>

            {/* Grid Canvas */}
            <div className="flex-1 overflow-y-auto pr-2 pb-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

                    {/* Colors */}
                    {session.moodboard.colorLogic.map(item => (
                        <ElementCard key={item.id} element={item} icon={Palette} />
                    ))}

                    {/* Materials */}
                    {session.moodboard.materials.map(item => (
                        <ElementCard key={item.id} element={item} icon={Layers} />
                    ))}

                    {/* Lighting */}
                    {session.moodboard.lighting.map(item => (
                        <ElementCard key={item.id} element={item} icon={Sun} />
                    ))}

                    {/* Typography */}
                    {session.moodboard.typography.map(item => (
                        <ElementCard key={item.id} element={item} icon={Type} />
                    ))}

                    {/* Composition */}
                    {session.moodboard.composition.map(item => (
                        <ElementCard key={item.id} element={item} icon={Layout} />
                    ))}
                </div>
            </div>
        </div>
    );
};
