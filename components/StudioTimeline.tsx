/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { GenerationIteration } from '../types';
import { Clock, Copy, ArrowRight, Wand2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface StudioTimelineProps {
  iterations: GenerationIteration[];
  activeId: string | null;
  onSelect: (id: string, image: string) => void;
  onReusePrompt: (prompt: string) => void;
}

export const StudioTimeline: React.FC<StudioTimelineProps> = ({ iterations, activeId, onSelect, onReusePrompt }) => {
  if (iterations.length === 0) return null;

  return (
    <div className="w-full bg-surface border-t border-gray-100 p-4">
      <div className="flex items-center gap-2 mb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">
         <Clock size={14} />
         <span>Session Timeline</span>
         <span className="bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">{iterations.length}</span>
      </div>
      
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
         {iterations.map((iter) => (
             <motion.div 
               key={iter.id}
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               onClick={() => onSelect(iter.id, iter.image)}
               className={`relative flex-shrink-0 w-64 bg-white rounded-xl border cursor-pointer transition-all group ${
                   activeId === iter.id ? 'border-purple-500 ring-2 ring-purple-100' : 'border-gray-200 hover:border-purple-300'
               }`}
             >
                 <div className="flex gap-3 p-3">
                     <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                         <img src={iter.image} alt="iter" className="w-full h-full object-cover" />
                     </div>
                     <div className="flex-1 min-w-0 flex flex-col justify-between">
                         <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed" title={iter.prompt}>
                            {iter.prompt}
                         </p>
                         <div className="flex justify-between items-center mt-2">
                             <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">
                                {new Date(iter.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                             </span>
                             <button 
                               onClick={(e) => { e.stopPropagation(); onReusePrompt(iter.prompt); }}
                               className="text-purple-600 hover:bg-purple-50 p-1 rounded-md transition-colors"
                               title="Reuse Prompt"
                             >
                                <Copy size={12} />
                             </button>
                         </div>
                     </div>
                 </div>
                 {activeId === iter.id && (
                     <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-purple-500 rounded-full border-2 border-white"></div>
                 )}
             </motion.div>
         ))}
      </div>
    </div>
  );
};