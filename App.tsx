/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module AppRoot
 * @responsibility Application Entry Point & Routing
 * @owner Core Team
 * @includes Providers, Router, Shell Layout
 */

import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './store';
import { TOOLS } from './constants';
// Lazy load pages to reduce initial bundle size
const Dashboard = React.lazy(() => import('./pages/Dashboard').then(module => ({ default: module.Dashboard })));
const ToolWorkspace = React.lazy(() => import('./pages/ToolWorkspace').then(module => ({ default: module.ToolWorkspace })));

import { AppState, Language } from './types';
import { ErrorBoundaryRoot, FeatureErrorBoundary } from './core/errors';
import { logger } from './utils/logger';
import { ShortcutEventBus } from './core/shortcuts/ShortcutOrchestrator';
import { ShellLayout } from './ui/layout/ShellLayout';
import { useAppInitialization } from './core/hooks/useAppInitialization';

const AppContent: React.FC = () => {
    const navigate = useNavigate();

    // Global Initialization
    useAppInitialization();

    // UI State
    const [language, setLanguage] = useState<Language>('en');
    const [historyOpen, setHistoryOpen] = useState(false);
    const [aboutOpen, setAboutOpen] = useState(false);

    // Actions
    const toggleLanguage = () => setLanguage(prev => prev === 'en' ? 'ar' : 'en');

    const appState: AppState = {
        language,
        toggleLanguage
    };

    // Listen to Shortcut Events (UI & Navigation)
    useEffect(() => {
        const unsubs = [
            ShortcutEventBus.on('ui.history.toggle', () => setHistoryOpen(prev => !prev)),
            ShortcutEventBus.on('i18n.toggle', toggleLanguage),
            ShortcutEventBus.on('nav.goDashboard', () => navigate('/')),

            // Tool Navigation
            ShortcutEventBus.on('nav.goPromptToImage', () => navigate('/tool/prompt-to-image')),
            ShortcutEventBus.on('nav.goUpscaler', () => navigate('/tool/smart-upscaler')),
            ShortcutEventBus.on('nav.goEnhancer', () => navigate('/tool/image-enhancer')),
            ShortcutEventBus.on('nav.goMockup', () => navigate('/tool/mockup-forge')),
            ShortcutEventBus.on('nav.goVis', () => navigate('/tool/vis')),

            ShortcutEventBus.on('ui.cancel', () => {
                setHistoryOpen(false);
                setAboutOpen(false);
            }),
        ];
        return () => unsubs.forEach(u => u());
    }, [navigate]);

    const handleToolSelect = (id: string) => {
        navigate(`/tool/${id}`);
        logger.nav.info(`tool_selected: ${id}`);
    };

    const handleSaveHistory = (original: string | undefined, generated: string) => {
        // Logic handled in ToolWorkspace via hook
    };

    return (
        <ShellLayout
            language={language}
            toggleLanguage={toggleLanguage}
            historyOpen={historyOpen}
            setHistoryOpen={setHistoryOpen}
            aboutOpen={aboutOpen}
            setAboutOpen={setAboutOpen}
        >
            <React.Suspense fallback={<div className="h-screen w-full flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>}>
                <Routes>
                    <Route path="/" element={<Dashboard appState={appState} onToolSelect={handleToolSelect} />} />
                    {TOOLS.map(tool => (
                        <React.Fragment key={tool.id}>
                            <Route
                                path={`/tool/${tool.id}`}
                                element={
                                    <FeatureErrorBoundary toolId={tool.id} featureName={tool.nameEn}>
                                        <ToolWorkspace
                                            tool={tool}
                                            language={language}
                                            onBack={() => navigate('/')}
                                            onSaveHistory={handleSaveHistory}
                                        />
                                    </FeatureErrorBoundary>
                                }
                            />
                        </React.Fragment>
                    ))}
                </Routes>
            </React.Suspense>
        </ShellLayout>
    );
};

const App: React.FC = () => {
    return (
        <ErrorBoundaryRoot>
            <QueryClientProvider client={queryClient}>
                <HashRouter>
                    <AppContent />
                </HashRouter>
            </QueryClientProvider>
        </ErrorBoundaryRoot>
    );
};

export default App;
