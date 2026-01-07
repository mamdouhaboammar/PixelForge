/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React, { useEffect, useState } from 'react';
import { useDirectorStore } from '../../store/director.store';
import { StoryboardIntelligence } from '../../ai/StoryboardIntelligence';
import { Loader2, RefreshCw, Film, Camera, Heart, Image as ImageIcon, CheckCircle, LayoutTemplate } from 'lucide-react';
import { StoryboardFrame } from '../../core/types';

export const StoryboardBuilder: React.FC = () => {
    const { session, setStoryboard } = useDirectorStore();
    const [isGenerating, setIsGenerating] = useState(false);

    // Auto-generate if not exists
    useEffect(() => {
        if (!session.storyboard && session.strategy) {
            handleGenerate();
        }
    }, [session.strategy]);

    const handleGenerate = async () => {
        if (!session.strategy) return;

        setIsGenerating(true);
        try {
            // Default to SOCIAL for now, could be selectable
            const storyboard = await StoryboardIntelligence.generateStoryboard(session.strategy, 'SOCIAL');
            setStoryboard(storyboard);
        } catch (error) {
            console.error('Storyboard generation failed', error);
        } finally {
            setIsGenerating(false);
        }
    };

    if (isGenerating) {
        return (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
                <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                    <Loader2 className="animate-spin text-indigo-400 relative z-10" size={48} />
                </div>
                <div className="text-center space-y-2">
                    <h3 className="text-xl font-bold text-white">Directing the Narrative...</h3>
                    <p className="text-gray-400">Planning shots, camera angles, and emotional beats.</p>
                </div>
            </div>
        );
    }

    if (!session.storyboard) return null;

    interface FrameCardProps {
        frame: StoryboardFrame;
        index: number;
    }

    const FrameCard: React.FC<FrameCardProps> = ({ frame, index }) => (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-gray-600 transition-all flex flex-col h-full group">
            {/* Header / Number */}
            <div className="px-4 py-3 bg-gray-800/50 border-b border-gray-800 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-full bg-white/10 text-xs font-bold flex items-center justify-center text-white">
                        {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-gray-300 uppercase tracking-wide">{frame.intent}</span>
                </div>
                {frame.assetTypeNeeded === 'IMAGE' && <ImageIcon size={14} className="text-gray-500" />}
                {frame.assetTypeNeeded === 'VIDEO' && <Film size={14} className="text-gray-500" />}
                {frame.assetTypeNeeded === 'MOCKUP' && <LayoutTemplate size={14} className="text-gray-500" />}
            </div>

            {/* Visual Description (The "Shot") */}
            <div className="p-5 flex-1 space-y-4">
                <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase">Visual Action</h4>
                    <p className="text-sm text-gray-200 leading-relaxed font-medium">
                        {frame.visualDescription}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center space-x-1 text-indigo-400">
                            <Camera size={12} />
                            <h5 className="text-[10px] font-bold uppercase">Camera</h5>
                        </div>
                        <p className="text-xs text-gray-400">{frame.cameraLogic}</p>
                    </div>

                    <div className="space-y-1">
                        <div className="flex items-center space-x-1 text-pink-400">
                            <Heart size={12} />
                            <h5 className="text-[10px] font-bold uppercase">Emotion</h5>
                        </div>
                        <p className="text-xs text-gray-400">{frame.emotionalBeat}</p>
                    </div>
                </div>
            </div>

            {/* Actions (Future Integration) */}
            <div className="bg-gray-950/30 p-3 border-t border-gray-800 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded transition-colors">
                    Generate Shot
                </button>
            </div>
        </div>
    );

    return (
        <div className="h-full flex flex-col max-w-7xl mx-auto animate-in fade-in duration-500 pb-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <div className="flex items-center space-x-3">
                        <h2 className="text-2xl font-bold text-white">Storyboard Narrative</h2>
                        <span className="px-2 py-0.5 rounded bg-indigo-900/30 text-indigo-300 border border-indigo-800/50 text-xs font-bold uppercase tracking-wider">
                            {session.storyboard.type} Campaign
                        </span>
                    </div>
                    <p className="text-gray-400 mt-1">{session.storyboard.narrativeArc}</p>
                </div>
                <button
                    onClick={handleGenerate}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors"
                >
                    <RefreshCw size={14} />
                    <span>Regenerate Narrative</span>
                </button>
            </div>

            {/* Frames Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
                {session.storyboard.frames.map((frame, idx) => (
                    <FrameCard key={frame.id} frame={frame} index={idx} />
                ))}
            </div>

            {/* Handoff Section */}
            <div className="mt-12 p-8 bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl border border-gray-700 text-center space-y-6">
                <CheckCircle size={48} className="mx-auto text-green-400" />
                <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-white">Creative Vision Ready</h3>
                    <p className="text-gray-400 max-w-lg mx-auto">
                        You have defined the strategy, moodboard, and narrative sequence.
                        Your creative direction is locked and ready for production.
                    </p>
                </div>

                <div className="flex justify-center gap-4">
                    <button className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                        Export PDF Brief
                    </button>
                    <button className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shadow-lg shadow-indigo-900/50 transition-transform hover:scale-105">
                        Start Production in Stage
                    </button>
                </div>
            </div>
        </div>
    );
};
