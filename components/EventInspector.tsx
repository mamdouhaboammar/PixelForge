/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState, useRef } from 'react';
import { eventBus } from '../core/EventBus';
import { AppEvent } from '../core/EventTypes';
import { Activity, X, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const EventInspector: React.FC = () => {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = eventBus.on('*', (event) => {
      setEvents(prev => [event, ...prev].slice(0, 50));
    });
    return () => { unsub(); };
  }, []);

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 bg-black/80 text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform z-[90]"
        title="Event Inspector"
      >
        <Activity size={20} />
      </button>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-4 left-4 w-96 bg-gray-900 text-gray-200 rounded-xl shadow-2xl border border-gray-700 z-[90] flex flex-col max-h-[400px]"
    >
      <div className="p-3 border-b border-gray-700 flex justify-between items-center bg-gray-800 rounded-t-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
           <Activity size={14} className="text-green-400" /> 
           Live Event Stream
        </h3>
        <button onClick={() => setIsOpen(false)} className="hover:text-white text-gray-400"><X size={16}/></button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-2 font-mono text-xs">
        <AnimatePresence>
        {events.map((e) => (
          <motion.div 
            key={e.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`p-2 rounded bg-gray-800 border-l-2 ${e.meta?.isError ? 'border-red-500' : 'border-blue-500'}`}
          >
            <div className="flex justify-between opacity-50 mb-1">
               <span>{new Date(e.timestamp).toLocaleTimeString()}</span>
               <span>{e.source}</span>
            </div>
            <div className="font-bold text-green-300">{e.type}</div>
            {e.meta?.isError && <div className="text-red-400 mt-1">{e.meta.errorMessage}</div>}
          </motion.div>
        ))}
        </AnimatePresence>
        {events.length === 0 && <div className="text-center py-4 opacity-30">Waiting for events...</div>}
      </div>
    </motion.div>
  );
};