/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import React from 'react';
import { useDirectorStore } from '../../store/director.store';
import { CreativeStep } from '../../core/types';
import { Clock, RotateCcw } from 'lucide-react';

export const TimeTravelParams: React.FC = () => {
    const { session } = useDirectorStore();

    // Mock history for now since we don't have full state persistence history in correct format yet
    // In real app, this would read from session.history
    const historyPoints = [
        { id: '1', step: 'BRIEF', timestamp: session.createdAt, label: 'Initial Brief' },
        { id: '2', step: 'STRATEGY', timestamp: session.createdAt + 10000, label: 'Strategy Generated' },
        { id: '3', step: 'MOODBOARD', timestamp: session.createdAt + 20000, label: 'Moodboard V1' },
    ];

    if (session.history.length > 0) {
        // Use real history if available
    }

    return (
        <div className="fixed top-20 right-6 z-40">
            <div className="group relative">
                <button className="p-2 bg-gray-900/80 backdrop-blur border border-gray-700 rounded-full text-gray-400 hover:text-white hover:border-gray-500 transition-all shadow-lg">
                    <Clock size={20} />
                </button>

                {/* Popover Timeline */}
                <div className="absolute top-12 right-0 w-64 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl p-4 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all origin-top-right">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-between">
                        <span>Creative History</span>
                        <span className="text-[10px] bg-gray-800 px-1.5 py-0.5 rounded">BETA</span>
                    </h3>

                    <div className="space-y-4 relative">
                        {/* Vertical Line */}
                        <div className="absolute left-1.5 top-2 bottom-2 w-px bg-gray-800" />

                        {historyPoints.map((point) => (
                            <div key={point.id} className="relative pl-6 flex items-start group/item cursor-pointer">
                                <div className="absolute left-0 top-1.5 w-3 h-3 rounded-full border-2 border-gray-800 bg-gray-900 group-hover/item:border-indigo-500 group-hover/item:bg-indigo-900 transition-colors z-10" />

                                <div>
                                    <div className="text-sm font-medium text-gray-300 group-hover/item:text-white transition-colors">
                                        {point.label}
                                    </div>
                                    <div className="text-[10px] text-gray-500 mt-0.5">
                                        {new Date(point.timestamp).toLocaleTimeString()}
                                    </div>
                                </div>

                                <button className="absolute right-0 top-0 p-1 opacity-0 group-hover/item:opacity-100 text-indigo-400 hover:bg-indigo-900/30 rounded transition-all">
                                    <RotateCcw size={12} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-800 text-[10px] text-gray-600 text-center">
                        Click arrow to restore state
                    </div>
                </div>
            </div>
        </div>
    );
};
