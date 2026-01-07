/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Layout, Sparkles, Download, Box, Image as ImageIcon, Clock, Undo2, Redo2, Layers, Aperture } from 'lucide-react';
import { SceneTabs } from './SceneTabs';
import { InspectorPanel } from './InspectorPanel';
import { RenderViewport } from './RenderViewport';
import { RenderHistoryModal } from './RenderHistoryModal';
import { HistoryDrawer } from './HistoryDrawer';
import { NextActionBanner } from './NextActionBanner';
import { Language } from '../../../types';
import { CanvasRenderer } from './CanvasRenderer';
import { AssetPlacer } from '../tools/AssetPlacer';
import { RenderLab } from './RenderLab/RenderLab';
import { StorageIndicator } from './StorageIndicator';
import { StorageWarningModal } from './StorageWarningModal';

// Zustand store imports
import {
    useStageStore,
    useScenes,
    useActiveSceneId,
    useActiveScene,
    useHistoryDrawerOpen,
    useCanUndo,
    useCanRedo,
    useIsRendering
} from '../store';

interface StageLayoutProps {
    language: Language;
}

export const StageLayout: React.FC<StageLayoutProps> = ({ language }) => {
    // Mode: 'composition' (Canvas) or 'codex' (Darkroom/Render)
    const [viewMode, setViewMode] = useState<'composition' | 'render'>('composition');
    const [activeSidebarItem, setActiveSidebarItem] = useState<string>('design');
    const [showHistory, setShowHistory] = useState(false);
    const [showStorageModal, setShowStorageModal] = useState(false);
    const isEn = language === 'en';

    // Zustand store hooks
    const scenes = useScenes();
    const activeSceneId = useActiveSceneId();
    const activeScene = useActiveScene();
    const historyDrawerOpen = useHistoryDrawerOpen();
    const canUndo = useCanUndo();
    const canRedo = useCanRedo();
    const isRendering = useIsRendering();

    // Store actions
    const createScene = useStageStore((s) => s.createScene);
    const setActiveSceneId = useStageStore((s) => s.setActiveScene);
    const setUIState = useStageStore((s) => s.setUIState);
    const undo = useStageStore((s) => s.undo);
    const redo = useStageStore((s) => s.redo);

    const handleCreateScene = useCallback(() => {
        createScene(`Scene ${scenes.length + 1}`);
    }, [createScene, scenes.length]);

    const handleUndo = useCallback(() => {
        if (activeSceneId && canUndo) {
            undo(activeSceneId);
        }
    }, [activeSceneId, canUndo, undo]);

    const handleRedo = useCallback(() => {
        if (activeSceneId && canRedo) {
            redo(activeSceneId);
        }
    }, [activeSceneId, canRedo, redo]);

    const handleOpenHistoryDrawer = useCallback(() => {
        setUIState({ historyDrawerOpen: true });
    }, [setUIState]);

    const handleOpenCatalog = useCallback(() => {
        setUIState({ catalogModalOpen: true });
    }, [setUIState]);

    const handleDeleteScene = useCallback((sceneId: string) => {
        useStageStore.getState().deleteScene(sceneId);
    }, []);

    const handleRenameScene = useCallback((sceneId: string, newName: string) => {
        useStageStore.getState().updateScene(sceneId, { title: newName }, false);
    }, []);

    return (
        <div className="flex flex-col h-[calc(100vh-10rem)] bg-white rounded-[2rem] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
            {/* Top Bar: 56px (7 × 8pt) */}
            <div className="h-14 flex items-center justify-between px-5 border-b border-gray-100 bg-gradient-to-b from-white to-gray-50/50">
                <div className="flex items-center gap-4">
                    {/* Mode Switcher */}
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                        <button
                            onClick={() => setViewMode('composition')}
                            className={`px-3 py-1 text-xs font-bold rounded-md flex items-center gap-2 transition-all ${viewMode === 'composition' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Layout size={14} /> {isEn ? "Compose" : "تكوين"}
                        </button>
                        <button
                            onClick={() => setViewMode('render')}
                            className={`px-3 py-1 text-xs font-bold rounded-md flex items-center gap-2 transition-all ${viewMode === 'render' ? 'bg-white shadow-sm text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Aperture size={14} /> {isEn ? "Render" : "تصير"}
                        </button>
                    </div>

                    <div className="h-4 w-px bg-gray-300" />

                    <div className="flex items-center gap-3 overflow-x-auto no-scrollbar max-w-[400px]">
                        <SceneTabs
                            scenes={scenes.map(s => ({ id: s.id, name: s.title, status: s.status }))}
                            activeId={activeSceneId}
                            onSelect={(id) => setActiveSceneId(id)}
                            onDelete={handleDeleteScene}
                            onRename={handleRenameScene}
                        />
                        <button
                            onClick={handleCreateScene}
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600 transition-all shrink-0"
                            title={isEn ? "New Scene" : "مشهد جديد"}
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Storage Indicator */}
                    <StorageIndicator
                        onCleanupClick={() => setShowStorageModal(true)}
                    />
                    {/* Undo/Redo */}
                    <div className="flex items-center gap-1 mr-2">
                        <button
                            onClick={handleUndo}
                            disabled={!canUndo}
                            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${canUndo
                                ? 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                                : 'text-gray-300 cursor-not-allowed'
                                }`}
                            title={isEn ? "Undo" : "تراجع"}
                        >
                            <Undo2 size={16} />
                        </button>
                        <button
                            onClick={handleRedo}
                            disabled={!canRedo}
                            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${canRedo
                                ? 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                                : 'text-gray-300 cursor-not-allowed'
                                }`}
                            title={isEn ? "Redo" : "إعادة"}
                        >
                            <Redo2 size={16} />
                        </button>
                    </div>

                    <button
                        onClick={handleOpenHistoryDrawer}
                        className="h-9 px-3 flex items-center gap-2 text-[12px] font-semibold text-gray-500 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition-all"
                    >
                        <Clock size={15} />
                        {isEn ? "History" : "السجل"}
                    </button>
                    <div className="h-5 w-px bg-gray-200" />
                    <button
                        disabled={isRendering}
                        className="h-9 px-4 flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-[12px] font-bold rounded-xl hover:from-blue-700 hover:to-blue-800 shadow-sm shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download size={15} />
                        {isEn ? "Export Pack" : "تصدير الحزمة"}
                    </button>
                </div>
            </div>

            {/* Next Action Banner - Only in Composition Mode */}
            {viewMode === 'composition' && (
                <NextActionBanner
                    onUpload={() => setActiveSidebarItem('design')}
                    onSelectObject={handleOpenCatalog}
                    className="mx-4 mt-3"
                />
            )}

            {/* Main Workspace */}
            <div className="flex flex-1 overflow-hidden relative">

                {/* RENDER MODE (Darkroom) */}
                {viewMode === 'render' ? (
                    <div className="w-full h-full bg-gray-950 text-white overflow-hidden">
                        <RenderLab scene={activeScene as any} onClose={() => setViewMode('composition')} />
                    </div>
                ) : (
                    /* COMPOSITION MODE (Canvas) */
                    <>
                        {/* Left Sidebar: 72px (9 × 8pt) */}
                        <div className="w-[72px] border-r border-gray-100 flex flex-col items-center py-5 gap-2 bg-gradient-to-b from-white to-gray-50/30 shrink-0 z-20">
                            <SidebarIcon
                                icon={ImageIcon}
                                label={isEn ? "Design" : "التصميم"}
                                active={activeSidebarItem === 'design'}
                                onClick={() => setActiveSidebarItem('design')}
                            />
                            <SidebarIcon
                                icon={Box}
                                label={isEn ? "Object" : "المجسم"}
                                active={activeSidebarItem === 'object'}
                                onClick={() => setActiveSidebarItem('object')}
                            />
                            <SidebarIcon
                                icon={Layers}
                                label={isEn ? "Layers" : "الطبقات"}
                                active={activeSidebarItem === 'layers'}
                                onClick={() => setActiveSidebarItem('layers')}
                            />
                            <div className="mt-auto pt-4 border-t border-gray-100 w-full flex justify-center">
                                <SidebarIcon
                                    icon={Sparkles}
                                    label={isEn ? "AI" : "ذكي"}
                                    highlight
                                    active={activeSidebarItem === 'ai'}
                                    onClick={() => setActiveSidebarItem('ai')}
                                />
                            </div>
                        </div>

                        {/* Viewport: The Canvas */}
                        <div className="flex-1 bg-gradient-to-br from-gray-50 to-gray-100/50 relative overflow-hidden">
                            {/* Tools Overlay */}
                            <AssetPlacer />

                            {/* Canvas */}
                            <CanvasRenderer />
                        </div>

                        {/* Right Sidebar: Inspector - 320px (40 × 8pt) */}
                        <div className="w-80 border-l border-gray-100 bg-white overflow-hidden shrink-0 z-20">
                            <InspectorPanel scene={activeScene as any} language={language} />
                        </div>
                    </>
                )}
            </div>

            {/* Render History Modal */}
            <RenderHistoryModal
                isOpen={showHistory}
                onClose={() => setShowHistory(false)}
                scene={activeScene as any}
                language={language}
            />

            {/* History Drawer */}
            <HistoryDrawer />

            {/* Storage Warning Modal */}
            <StorageWarningModal
                isOpen={showStorageModal}
                onClose={() => setShowStorageModal(false)}
            />
        </div>
    );
};

/* Sidebar Icon Component - 56px height (7 × 8pt) */
const SidebarIcon = ({
    icon: Icon,
    label,
    active = false,
    highlight = false,
    onClick
}: {
    icon: any,
    label: string,
    active?: boolean,
    highlight?: boolean,
    onClick?: () => void
}) => (
    <button
        onClick={onClick}
        className="w-14 h-14 flex flex-col items-center justify-center gap-1 cursor-pointer group transition-all"
    >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${highlight
            ? active
                ? 'bg-purple-500 text-white shadow-sm shadow-purple-500/30'
                : 'bg-purple-50 text-purple-500 group-hover:bg-purple-100'
            : active
                ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/30'
                : 'bg-transparent text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-600'
            }`}>
            <Icon size={20} />
        </div>
        <span className={`text-[9px] font-bold uppercase tracking-wide transition-colors ${active
            ? highlight ? 'text-purple-600' : 'text-blue-600'
            : 'text-gray-400'
            }`}>
            {label}
        </span>
    </button>
);