/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module ToolWorkspace (Refactored)
 * @responsibility Route to specific tool workspaces based on tool ID
 * @owner LegacyRefactorTeam
 * @includes UpscaleWorkspace, EnhanceWorkspace, GenerateWorkspace, MockupsSpacesView, IconsmithWorkspace
 */

import React, { Suspense, lazy } from 'react';
import { ToolConfig, Language } from '../types';
import { LoadingSpinner } from '../ui/components/LoadingSpinner';

// Initial loading state for tool chunks
const ToolLoading = () => (
  <div className="w-full h-full flex items-center justify-center bg-slate-50 dark:bg-slate-950">
    <LoadingSpinner size="lg" label="Loading Tool..." />
  </div>
);

// Lazy Loaded Workspaces
const DirectorWorkspace = lazy(() => import('../components/DirectorWorkspace').then(m => ({ default: m.DirectorWorkspace })));
const IconsmithWorkspace = lazy(() => import('../modules/iconsmith/ui/IconsmithWorkspace').then(m => ({ default: m.IconsmithWorkspace })));
const SlidesmithWorkspace = lazy(() => import('../modules/slidesmith/ui/SlidesmithWorkspace').then(m => ({ default: m.SlidesmithWorkspace })));
const MockupsSpacesView = lazy(() => import('../modules/mockups-spaces/ui/MockupsSpacesView').then(m => ({ default: m.MockupsSpacesView })));
const UpscaleWorkspace = lazy(() => import('../modules/upscaler/ui/UpscaleWorkspace').then(m => ({ default: m.UpscaleWorkspace })));
const EnhanceWorkspace = lazy(() => import('../modules/enhancer/ui/EnhanceWorkspace').then(m => ({ default: m.EnhanceWorkspace })));
const GenerateWorkspace = lazy(() => import('../modules/generator/ui/GenerateWorkspace').then(m => ({ default: m.GenerateWorkspace })));

interface ToolWorkspaceProps {
  tool: ToolConfig;
  language: Language;
  onBack: () => void;
  onSaveHistory: (original: string | undefined, generated: string) => void;
}

export const ToolWorkspace: React.FC<ToolWorkspaceProps> = ({ tool, language, onBack, onSaveHistory }) => {
  const isUpscaler = tool.id === 'upscale';
  const isEnhancer = tool.id === 'enhance';
  const isGenerate = tool.id === 'generate';
  const isDirector = tool.id === 'concept-expander';
  const isMockupsSpaces = tool.id === 'mockups-spaces';
  const isIconsmith = tool.id === 'icon-smith';
  const isSlidesmith = tool.id === 'slide-smith';
  const isReference = tool.id === 'reference';

  return (
    <Suspense fallback={<ToolLoading />}>
      {isIconsmith && (
        <div className="w-full h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 overflow-hidden">
          <IconsmithWorkspace onBack={onBack} />
        </div>
      )}

      {isMockupsSpaces && (
        <div className="w-full h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 overflow-hidden">
          <MockupsSpacesView onBack={onBack} />
        </div>
      )}

      {isSlidesmith && (
        <div className="relative flex flex-col gap-6 h-[calc(100vh-12rem)]">
          <SlidesmithWorkspace />
        </div>
      )}

      {isDirector && <DirectorWorkspace language={language} />}

      {isUpscaler && (
        <UpscaleWorkspace
          tool={tool}
          language={language}
          onBack={onBack}
          onSaveHistory={onSaveHistory}
        />
      )}

      {isEnhancer && (
        <EnhanceWorkspace
          tool={tool}
          language={language}
          onBack={onBack}
          onSaveHistory={onSaveHistory}
        />
      )}

      {(isGenerate || isReference) && (
        <GenerateWorkspace
          tool={tool}
          language={language}
          onBack={onBack}
          onSaveHistory={onSaveHistory}
        />
      )}

      {!isIconsmith && !isMockupsSpaces && !isSlidesmith && !isDirector && !isUpscaler && !isEnhancer && !isGenerate && !isReference && (
        <div className="p-10 text-center">
          Unknown Tool ID: {tool.id}
        </div>
      )}
    </Suspense>
  );
};