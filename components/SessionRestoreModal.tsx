/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState } from 'react';
import { SessionData } from '../types';
import { SessionManager } from '../core/SessionManager';
import { motion, AnimatePresence } from 'framer-motion';
import { History, X, ArrowRight, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SessionRestoreModal: React.FC = () => {
  const [lastSession, setLastSession] = useState<SessionData | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
      const checkRecovery = async () => {
          // Check if we have a recent session (younger than 24h)
          const session = await SessionManager.recoverLastSession();
          if (session && (Date.now() - session.lastActive < 24 * 60 * 60 * 1000)) {
              // Don't show if we are already in a tool, maybe? 
              // For now, show on dashboard load mostly.
              if (window.location.hash === '#/' || window.location.hash === '') {
                   setLastSession(session);
                   setIsVisible(true);
              }
          }
      };
      checkRecovery();
  }, []);

  const handleRestore = () => {
      if (lastSession) {
          SessionManager.loadSession(lastSession.id);
          // Navigate to tool with state injection flag (handled by useSessionSync indirectly or simple nav)
          // Actually, we need to pass the state. 
          // The pattern here is: Navigate -> Tool checks DB for "Current Session ID" -> Restores.
          navigate(`/tool/${lastSession.toolId}?restore=${lastSession.id}`);
          setIsVisible(false);
      }
  };

  const handleDismiss = () => {
      setIsVisible(false);
      SessionManager.startNewSession('generate'); // Just reset
  };

  if (!isVisible || !lastSession) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-6 right-6 z-[100] max-w-sm w-full"
      >
        <div className="bg-white rounded-2xl shadow-2xl border border-purple-100 p-4 relative overflow-hidden">
            {/* Decor */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
            
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 text-purple-600">
                    <History size={20} />
                    <h3 className="font-bold text-sm">Resume Session?</h3>
                </div>
                <button onClick={handleDismiss} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
            </div>

            <div className="flex gap-3 mb-4">
                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                    {lastSession.thumbnail ? (
                        <img src={lastSession.thumbnail} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 font-bold uppercase">{lastSession.toolId.slice(0,2)}</div>
                    )}
                </div>
                <div>
                    <p className="text-sm font-semibold text-gray-800 capitalize">{lastSession.toolId.replace('-', ' ')}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                        <Clock size={10} />
                        {new Date(lastSession.lastActive).toLocaleTimeString()} · {new Date(lastSession.lastActive).toLocaleDateString()}
                    </p>
                </div>
            </div>

            <div className="flex gap-2">
                <button 
                  onClick={handleDismiss}
                  className="flex-1 py-2 text-xs font-bold text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
                >
                    Dismiss
                </button>
                <button 
                  onClick={handleRestore}
                  className="flex-1 py-2 text-xs font-bold bg-purple-600 text-white rounded-lg shadow-md shadow-purple-200 hover:bg-purple-700 transition-colors flex items-center justify-center gap-1"
                >
                    Restore <ArrowRight size={12} />
                </button>
            </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};