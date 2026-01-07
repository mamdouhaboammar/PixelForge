/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { ObjectURLManager } from '../../../utils/ObjectURLManager';
import type { IconSettings, ExportFormat, IconHistoryEntry } from '../types';
import type { AiErrorReport } from '../../../ai/errors/aiError.types';

interface IconsmithState {
  // Generation state
  isGenerating: boolean;
  isRefining: boolean;
  currentIcon: string | null; // Object URL (must revoke!)
  currentSvgCode: string | null;
  currentIconId: string | null;
  settings: IconSettings;

  // History
  historyIds: string[];
  activeHistoryId: string | null;

  // UI state
  showAdvancedOptions: boolean;
  showHistoryPanel: boolean;
  exportFormat: ExportFormat;

  // Error state
  error: string | null;
  aiError: AiErrorReport | null;

  // Actions
  setSettings: (settings: Partial<IconSettings>) => void;
  setGenerating: (loading: boolean) => void;
  setRefining: (loading: boolean) => void;
  setCurrentIcon: (url: string | null, id: string | null, svgCode?: string | null) => void;
  addToHistory: (id: string) => void;
  setHistoryIds: (ids: string[]) => void;
  setActiveHistory: (id: string | null) => void;
  setShowAdvancedOptions: (show: boolean) => void;
  setShowHistoryPanel: (show: boolean) => void;
  setExportFormat: (format: ExportFormat) => void;
  setError: (error: string | null) => void;
  setAiError: (error: AiErrorReport | null) => void;
  reset: () => void;
  revokeCurrentIcon: () => void;
}

const initialSettings: IconSettings = {
  semanticIntent: '',
  style: 'minimal',
  size: '24x24',
  gridSize: 24,
  detailLevel: 'balanced',
  tone: 'neutral',
  styleReference: undefined,
};

export const useIconsmithStore = create<IconsmithState>()(
  devtools(
    (set, get) => ({
      // Initial state
      isGenerating: false,
      isRefining: false,
      currentIcon: null,
      currentSvgCode: null,
      currentIconId: null,
      settings: initialSettings,
      historyIds: [],
      activeHistoryId: null,
      showAdvancedOptions: false,
      showHistoryPanel: false,
      exportFormat: 'both',
      error: null,
      aiError: null,

      // Actions
      setSettings: (settings) =>
        set((state) => ({
          settings: { ...state.settings, ...settings },
        })),

      setGenerating: (isGenerating) => set({ isGenerating }),

      setRefining: (isRefining) => set({ isRefining }),

      setCurrentIcon: (currentIcon, currentIconId, currentSvgCode = null) => {
        // Release previous URL to prevent memory leak
        const prevUrl = get().currentIcon;
        if (prevUrl) {
          ObjectURLManager.release(prevUrl);
        }
        
        // Add reference to new URL if it exists
        if (currentIcon) {
          ObjectURLManager.addRef(currentIcon);
        }
        
        set({ currentIcon, currentIconId, currentSvgCode });
      },

      addToHistory: (id) =>
        set((state) => ({
          historyIds: [id, ...state.historyIds].slice(0, 50),
        })),

      setHistoryIds: (historyIds) => set({ historyIds }),

      setActiveHistory: (activeHistoryId) => set({ activeHistoryId }),

      setShowAdvancedOptions: (showAdvancedOptions) => set({ showAdvancedOptions }),

      setShowHistoryPanel: (showHistoryPanel) => set({ showHistoryPanel }),

      setExportFormat: (exportFormat) => set({ exportFormat }),

      setError: (error) => set({ error, isGenerating: false, isRefining: false }),

      setAiError: (aiError) => set({ aiError, isGenerating: false, isRefining: false }),

      reset: () => {
        const prevUrl = get().currentIcon;
        if (prevUrl) {
          ObjectURLManager.release(prevUrl);
        }
        set({
          currentIcon: null,
          currentSvgCode: null,
          currentIconId: null,
          error: null,
          aiError: null,
          isGenerating: false,
          isRefining: false,
        });
      },

      revokeCurrentIcon: () => {
        const prevUrl = get().currentIcon;
        if (prevUrl) {
          ObjectURLManager.release(prevUrl);
        }
      },
    }),
    { name: 'IconsmithStore' }
  )
);