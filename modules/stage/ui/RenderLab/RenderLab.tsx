/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React, { useState } from 'react';
import { useDirectorStore } from '../../../creative-director/store/director.store';
import { RenderEngine } from '../../render/RenderEngine';
import { RenderResult } from '../../render/RenderTypes';
import { StageScene } from '../../core/types';
import { Loader2, Camera, AlertTriangle, CheckCircle, RefreshCw, XCircle } from 'lucide-react';

interface Props {
    scene: StageScene;
    onClose: () => void;
}

export const RenderLab: React.FC<Props> = ({ scene, onClose }) => {
    const { session: creativeSession } = useDirectorStore();
    const [isRendering, setIsRendering] = useState(false);
    const [result, setResult] = useState<RenderResult | null>(null);
    const [history, setHistory] = useState<RenderResult[]>([]);

    const handleRender = async () => {
        setIsRendering(true);
        try {
            const engine = RenderEngine.getInstance();
            const renderResult = await engine.renderScene(scene, { creativeSession });

            setResult(renderResult);
            setHistory(prev => [renderResult, ...prev]);
        } catch (error) {
            console.error('Render failed', error);
        } finally {
            setIsRendering(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col animate-in fade-in duration-300">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900/50">
                <div className="flex items-center space-x-4">
                    <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                        The Darkroom
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-gray-800 text-xs text-gray-400 border border-gray-700">
                        Alpha Renderer
                    </span>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-800 rounded-full transition-colors"
                >
                    <XCircle size={24} className="text-gray-400" />
                </button>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Main Viewport */}
                <div className="flex-1 flex items-center justify-center p-8 bg-grid-white/[0.02]">
                    {!result && !isRendering && (
                        <div className="text-center space-y-4">
                            <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-4 border border-gray-700">
                                <Camera size={40} className="text-gray-500" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-300">Ready to Develop</h3>
                            <p className="text-gray-500 max-w-sm mx-auto">
                                Using <span className="text-indigo-400 font-mono">Gemini Pro Vision</span> to render high-fidelity output based on your strategy.
                            </p>
                            <button
                                onClick={handleRender}
                                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-bold shadow-lg shadow-indigo-900/20 transition-transform hover:scale-105 active:scale-95"
                            >
                                Start Render Process
                            </button>
                        </div>
                    )}

                    {isRendering && (
                        <div className="flex flex-col items-center space-y-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                                <Loader2 className="animate-spin text-indigo-400 relative z-10" size={64} />
                            </div>
                            <div className="text-center space-y-1">
                                <h3 className="text-lg font-bold text-white">Developing Negative...</h3>
                                <p className="text-sm text-gray-400">Injecting strategy context & applying moodboard logic.</p>
                            </div>
                        </div>
                    )}

                    {result && !isRendering && (
                        <div className="relative group max-w-4xl w-full">
                            <img
                                src={result.imageUrl}
                                alt="Render result"
                                className={`w-full rounded-lg shadow-2xl border ${result.status === 'REJECTED_BY_CRITIC' ? 'border-red-500/50' : 'border-green-500/30'
                                    }`}
                            />

                            {/* Critic Badge Overlays */}
                            {result.criticScore !== undefined && (
                                <div className="absolute top-4 right-4 flex flex-col space-y-2 items-end">
                                    <div className={`px-4 py-2 rounded-lg backdrop-blur-md border shadow-xl flex items-center space-x-3 ${result.status === 'REJECTED_BY_CRITIC'
                                            ? 'bg-red-950/80 border-red-500/50 text-red-100'
                                            : 'bg-green-950/80 border-green-500/50 text-green-100'
                                        }`}>
                                        {result.status === 'REJECTED_BY_CRITIC' ? <AlertTriangle size={18} /> : <CheckCircle size={18} />}
                                        <div>
                                            <div className="text-xs font-bold uppercase tracking-wider opacity-70">AICritic Score</div>
                                            <div className="text-xl font-black">{result.criticScore}/100</div>
                                        </div>
                                    </div>

                                    {result.criticFeedback && (
                                        <div className="max-w-xs bg-black/80 backdrop-blur border border-gray-700 rounded-lg p-3 text-sm text-gray-200 shadow-xl">
                                            <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Critic Feedback</span>
                                            "{result.criticFeedback}"
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <button className="px-6 py-2 bg-white text-black font-bold rounded-full shadow-lg hover:bg-gray-200">
                                    Save to Gallery
                                </button>
                                <button
                                    onClick={handleRender}
                                    className="px-6 py-2 bg-black/80 text-white font-bold rounded-full shadow-lg border border-gray-700 hover:bg-black"
                                >
                                    Rerender
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar / History */}
                <div className="w-80 border-l border-gray-800 bg-gray-900/30 p-4 flex flex-col">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Session History</h3>
                    <div className="flex-1 overflow-y-auto space-y-3">
                        {history.map((r, i) => (
                            <div
                                key={r.id}
                                onClick={() => setResult(r)}
                                className={`p-2 rounded-lg border cursor-pointer transition-all ${result?.id === r.id ? 'bg-gray-800 border-indigo-500' : 'bg-gray-900 border-gray-800 hover:border-gray-600'
                                    }`}
                            >
                                <div className="aspect-square bg-gray-950 rounded mb-2 overflow-hidden">
                                    {r.imageUrl ? (
                                        <img src={r.imageUrl} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-red-500">Failed</div>
                                    )}
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-500">#{history.length - i}</span>
                                    {r.criticScore && (
                                        <span className={`text-xs font-bold ${r.status === 'REJECTED_BY_CRITIC' ? 'text-red-400' : 'text-green-400'}`}>
                                            Score: {r.criticScore}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                        {history.length === 0 && (
                            <div className="text-center py-10 text-gray-600 text-sm">
                                No renders yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
