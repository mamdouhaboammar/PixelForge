/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module IconsmithWorkspace
 * @responsibility Iconsmith Tool Layout & Composition
 * @owner AI Team
 * @includes Left Panel (Controls), Right Panel (Canvas), History Sidebar
 */

import React from 'react';
import { useIconsmithStore } from '../store/iconsmith.store';
import { IconHistoryPanel } from './IconHistoryPanel';
import { useIconsmithController } from '../hooks/useIconsmithController';
// Direct imports to prevent circular dependencies in barrel file
import { IconsmithLeftPanel } from './components/IconsmithLeftPanel';
import { IconsmithRightPanel } from './components/IconsmithRightPanel';

interface IconsmithWorkspaceProps {
  onBack?: () => void;
}

export function IconsmithWorkspace({ onBack }: IconsmithWorkspaceProps) {
  const showHistoryPanel = useIconsmithStore((s) => s.showHistoryPanel);
  const {
    snapshot,
    settings,
    setSettings,
    isEnhancing,
    isGenerating,
    isRefining,
    optimisticUrl,
    qualityStatus,
    suggestionsReady,
    handlers
  } = useIconsmithController();

  const currentIconUrl = snapshot?.context?.currentIconUrl;
  const lastIconUrl = snapshot?.context?.lastIconUrl;
  const displayIconUrl = optimisticUrl || currentIconUrl || lastIconUrl || null;
  const canRefine = !!displayIconUrl && !isGenerating;

  return (
    <div className="flex h-full bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950" role="main">
      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">

        <IconsmithLeftPanel
          snapshot={snapshot}
          settings={settings}
          setSettings={setSettings}
          handlers={handlers}
          uiState={{ isEnhancing, isGenerating, canRefine }}
          onBack={onBack}
        />

        <IconsmithRightPanel
          snapshot={snapshot}
          uiState={{
            optimisticUrl,
            qualityStatus,
            suggestionsReady,
            isGenerating,
            isRefining
          }}
        />

      </div>

      {/* Side Panel (History) */}
      {showHistoryPanel && <IconHistoryPanel />}
    </div>
  );
}
