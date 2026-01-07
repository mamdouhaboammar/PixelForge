/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useEffect } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Play, Loader2, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { eventBus } from '../../../core/EventBus';
import { MOCKUPS_SPACES_EVENTS } from '../events/events';

export function MockupSpecNode({ id, data }: NodeProps) {
  const [prompt, setPrompt] = useState('');
  const [status, setStatus] = useState<'idle' | 'generating' | 'completed' | 'error'>('idle');
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
      const unsubComplete = eventBus.on(MOCKUPS_SPACES_EVENTS.GENERATE_COMPLETED, (e) => {
          if (e.payload.id === id) {
              setResultUrl(e.payload.resultUrl);
              setStatus('completed');
          }
      });
      
      const unsubFail = eventBus.on(MOCKUPS_SPACES_EVENTS.GENERATE_FAILED, (e) => {
          if (e.payload.id === id) {
              setError(e.payload.error);
              setStatus('error');
          }
      });

      return () => { unsubComplete(); unsubFail(); };
  }, [id]);

  const handleRun = () => {
      if (!prompt) return;
      setStatus('generating');
      setError(null);
      if (data.onGenerate && typeof data.onGenerate === 'function') {
          (data.onGenerate as (prompt: string, settings: any) => void)(prompt, { style: 'Photorealistic' });
      }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl w-80 overflow-hidden">
      <Handle type="target" position={Position.Left} id="logo" className="w-3 h-3 bg-blue-500" />
      
      <div className="p-3 bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">Mockup Spec</span>
          <div className={`w-2 h-2 rounded-full ${status === 'generating' ? 'bg-yellow-500 animate-pulse' : status === 'completed' ? 'bg-green-500' : 'bg-gray-300'}`} />
      </div>

      <div className="p-4 space-y-4">
          {!resultUrl ? (
              <div className="space-y-3">
                   <textarea 
                      className="w-full p-2 text-xs border border-gray-200 dark:border-gray-600 rounded bg-white dark:bg-slate-900 text-gray-800 dark:text-white resize-none focus:ring-1 focus:ring-blue-500 outline-none"
                      rows={3}
                      placeholder="e.g. Embossed logo on leather wallet on wooden table"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                   />
                   
                   <button 
                      onClick={handleRun}
                      disabled={status === 'generating' || !prompt}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                   >
                      {status === 'generating' ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} fill="currentColor" />}
                      Generate
                   </button>
                   
                   {error && (
                       <div className="text-[10px] text-red-500 bg-red-50 p-2 rounded border border-red-100 flex items-center gap-1">
                           <AlertCircle size={12} /> {error}
                       </div>
                   )}
              </div>
          ) : (
              <div className="relative group">
                  <img src={resultUrl} alt="Result" className="w-full h-48 object-cover rounded-lg bg-gray-100" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                       <button onClick={() => window.open(resultUrl, '_blank')} className="p-2 bg-white rounded-full text-gray-800"><ImageIcon size={16}/></button>
                       <button onClick={() => setResultUrl(null)} className="px-3 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold">New</button>
                  </div>
              </div>
          )}
      </div>
    </div>
  );
}
