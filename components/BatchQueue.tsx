/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { UpscaleJob, Language } from '../types';
import { CheckCircle2, Circle, AlertCircle, Loader2, Download, Trash2, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BatchQueueProps {
  jobs: UpscaleJob[];
  isProcessing: boolean;
  onClear: () => void;
  onRemove: (id: string) => void;
  language: Language;
}

export const BatchQueue: React.FC<BatchQueueProps> = ({ jobs, isProcessing, onClear, onRemove, language }) => {
  const isEn = language === 'en';
  const completed = jobs.filter(j => j.status === 'done').length;
  const progress = jobs.length > 0 ? (completed / jobs.length) * 100 : 0;

  if (jobs.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
       <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
             <Layers size={20} className="text-blue-600" />
             {isEn ? "Batch Studio" : "استوديو الدفعات"}
             <span className="text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{jobs.length}</span>
          </h3>
          <button 
             onClick={onClear}
             disabled={isProcessing}
             className="text-xs text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg disabled:opacity-50"
          >
             {isEn ? "Clear All" : "مسح الكل"}
          </button>
       </div>

       {/* Progress Bar */}
       {isProcessing && (
           <div className="space-y-1">
               <div className="flex justify-between text-xs text-gray-500">
                   <span>Processing Queue...</span>
                   <span>{Math.round(progress)}%</span>
               </div>
               <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                   <div 
                      className="h-full bg-blue-600 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                   />
               </div>
           </div>
       )}

       {/* Jobs List */}
       <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
           <AnimatePresence>
               {jobs.map((job) => (
                   <motion.div
                      key={job.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className={`flex items-center gap-4 p-3 rounded-xl border transition-colors ${
                          job.status === 'processing' ? 'bg-blue-50/50 border-blue-200' : 'bg-gray-50 border-gray-100'
                      }`}
                   >
                       {/* Thumbnail */}
                       <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0 relative">
                           <img src={job.resultImage || job.originalImage} alt="thumb" className="w-full h-full object-cover" />
                           {job.status === 'done' && (
                               <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                   <CheckCircle2 size={16} className="text-white" />
                               </div>
                           )}
                       </div>

                       {/* Info */}
                       <div className="flex-1 min-w-0">
                           <p className="text-sm font-semibold text-gray-800 truncate">{job.fileName}</p>
                           <p className="text-xs text-gray-500 flex items-center gap-1">
                               {job.settings.scale} • {job.settings.preset} 
                               {job.status === 'processing' && <span className="text-blue-600 font-bold ml-2">Processing...</span>}
                               {job.status === 'error' && <span className="text-red-500 font-bold ml-2">Failed</span>}
                           </p>
                       </div>

                       {/* Status Icon / Action */}
                       <div className="flex-shrink-0">
                           {job.status === 'pending' && <Circle size={18} className="text-gray-300" />}
                           {job.status === 'processing' && <Loader2 size={18} className="text-blue-600 animate-spin" />}
                           {job.status === 'error' && <AlertCircle size={18} className="text-red-500" />}
                           {job.status === 'done' && (
                               <a href={job.resultImage} download={`upscale-${job.id}.png`} className="p-2 bg-white rounded-lg shadow-sm text-green-600 hover:text-green-700 block">
                                   <Download size={16} />
                               </a>
                           )}
                       </div>
                       
                       {job.status !== 'processing' && (
                           <button onClick={() => onRemove(job.id)} className="text-gray-400 hover:text-red-500">
                               <Trash2 size={16} />
                           </button>
                       )}
                   </motion.div>
               ))}
           </AnimatePresence>
       </div>
    </div>
  );
};
