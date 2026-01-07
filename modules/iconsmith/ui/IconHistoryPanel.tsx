/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState } from 'react';
import { X, Clock, GitBranch, Trash2 } from 'lucide-react';
import { useIconsmithStore } from '../store/iconsmith.store';
import { iconsmithVault } from '../vault/IconsmithVault';
import { eventBus } from '../../../core/EventBus';
import { ICONSMITH_EVENTS } from '../events/iconsmith.events';
import type { IconHistoryEntry } from '../types';

export function IconHistoryPanel() {
  const { showHistoryPanel, setShowHistoryPanel, historyIds } = useIconsmithStore();
  const [history, setHistory] = useState<IconHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (showHistoryPanel && historyIds.length > 0) {
      loadHistoryDetails();
    }
  }, [showHistoryPanel, historyIds]);

  const loadHistoryDetails = async () => {
    setLoading(true);
    try {
      const entries = await Promise.all(
        historyIds.map((id) => iconsmithVault.getIcon(id))
      );
      setHistory(entries.filter((e): e is IconHistoryEntry => e !== undefined));
    } catch (error) {
      console.error('Failed to load history details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = (entry: IconHistoryEntry) => {
    eventBus.emit({
      type: ICONSMITH_EVENTS.HISTORY_RESTORED,
      source: 'IconHistoryPanel',
      payload: { iconId: entry.id },
    });
    setShowHistoryPanel(false);
  };

  const handleDelete = async (id: string) => {
    try {
      await iconsmithVault.deleteIcon(id);
      eventBus.emit({
        type: ICONSMITH_EVENTS.HISTORY_CLEARED,
        source: 'IconHistoryPanel',
        payload: {},
      });
    } catch (error) {
      console.error('Failed to delete icon:', error);
    }
  };

  if (!showHistoryPanel) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-700 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            History
          </h2>
        </div>
        <button
          onClick={() => setShowHistoryPanel(false)}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          aria-label="Close history panel"
        >
          <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </button>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-slate-500 dark:text-slate-400">
            Loading history...
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-500 dark:text-slate-400 text-center">
            <Clock className="w-8 h-8 mb-2 opacity-50" />
            <p>No history yet</p>
            <p className="text-sm">Generate your first icon to get started</p>
          </div>
        ) : (
          history.map((entry) => (
            <div
              key={entry.id}
              className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer group"
            >
              {/* Thumbnail and Info */}
              <div className="flex gap-3 mb-3">
                <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <img
                    src={entry.resultImage}
                    alt={entry.promptText}
                    className="w-12 h-12 object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {entry.promptText}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {new Date(entry.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  {entry.version > 1 && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-blue-600 dark:text-blue-400">
                      <GitBranch className="w-3 h-3" />
                      v{entry.version}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleRestore(entry)}
                  className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded font-medium transition-colors"
                >
                  Restore
                </button>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded transition-colors"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
