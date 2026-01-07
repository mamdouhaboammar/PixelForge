/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState } from 'react';
import { SessionData } from '../types';
import { SessionManager } from '../core/SessionManager';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, ChevronRight, LayoutGrid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SessionHistorySidebar: React.FC<Props> = ({ isOpen, onClose }) => {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
        SessionManager.getRecentSessions().then(setSessions);
    }
  }, [isOpen]);

  const restore = (s: SessionData) => {
      SessionManager.loadSession(s.id);
      navigate(`/tool/${s.toolId}?restore=${s.id}`);
      onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 z-[90] backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-[100] border-l border-gray-100 flex flex-col"
          >
             <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                 <h2 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                     <Clock size={20} className="text-purple-600" />
                     Time Machine
                 </h2>
                 <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition-colors"><X size={20}/></button>
             </div>

             <div className="flex-1 overflow-y-auto p-4 space-y-3">
                 {sessions.length === 0 && (
                     <div className="text-center text-gray-400 py-10">
                         <LayoutGrid size={40} className="mx-auto mb-2 opacity-30" />
                         <p className="text-sm">No recorded sessions yet.</p>
                     </div>
                 )}
                 {sessions.map(s => (
                     <div 
                        key={s.id}
                        onClick={() => restore(s)}
                        className="group flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-purple-300 hover:bg-purple-50 cursor-pointer transition-all relative overflow-hidden"
                     >
                         <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden relative">
                             {s.thumbnail ? (
                                 <img src={s.thumbnail} className="w-full h-full object-cover" />
                             ) : (
                                 <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-gray-400 uppercase">
                                     {s.toolId.slice(0,3)}
                                 </div>
                             )}
                         </div>
                         <div className="flex-1 min-w-0">
                             <h4 className="font-bold text-sm text-gray-800 capitalize truncate">{s.toolId.replace('-', ' ')}</h4>
                             <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                 {new Date(s.lastActive).toLocaleDateString()}
                             </p>
                             <p className="text-[10px] text-gray-400 mt-0.5">
                                 {new Date(s.lastActive).toLocaleTimeString()}
                             </p>
                         </div>
                         <div className="flex items-center text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                             <ChevronRight size={16} />
                         </div>
                     </div>
                 ))}
             </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};