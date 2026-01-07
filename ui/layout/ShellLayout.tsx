/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @module ShellLayout
 * @responsibility Main Application Shell (Header, Footer, Overlays)
 * @owner Core Team
 * @includes Navbar, Global Modals, Accessibility Overlays
 */

import React, { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages, Github, History as HistoryIcon, Info, Keyboard } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { BrandFooter } from '../../branding';
import { SessionHistorySidebar } from '../../components/SessionHistorySidebar'; // Keep sidebar eager or lazy? Let's lazy load it.
import { CommandPaletteProvider } from '../../core/command-palette/CommandPaletteProvider';
import { ShortcutEventBus } from '../../core/shortcuts/ShortcutOrchestrator';
import { Language } from '../../types';

// Lazy load heavy/interactive overlays
const SessionRestoreModal = lazy(() => import('../../components/SessionRestoreModal').then(m => ({ default: m.SessionRestoreModal })));
const AboutDialog = lazy(() => import('../../branding').then(m => ({ default: m.AboutDialog })));
const ShortcutsModal = lazy(() => import('../shortcuts/ShortcutsModal').then(m => ({ default: m.ShortcutsModal })));

// Lazy load Dev/Debug Tools
const EventDevPanel = lazy(() => import('../../components/EventDevPanel').then(m => ({ default: m.EventDevPanel })));
const DebugPanel = lazy(() => import('../../ai/observability').then(m => ({ default: m.DebugPanel })));
const InteractionMetricsOverlay = lazy(() => import('../../modules/stage/ui').then(m => ({ default: m.InteractionMetricsOverlay })));

interface ShellLayoutProps {
    children: React.ReactNode;
    language: Language;
    toggleLanguage: () => void;
    historyOpen: boolean;
    setHistoryOpen: (open: boolean) => void;
    aboutOpen: boolean;
    setAboutOpen: (open: boolean) => void;
}

export const ShellLayout: React.FC<ShellLayoutProps> = ({
    children,
    language,
    toggleLanguage,
    historyOpen,
    setHistoryOpen,
    aboutOpen,
    setAboutOpen
}) => {
    const navigate = useNavigate();

    return (
        <CommandPaletteProvider>
            <div className={`min-h-screen font-dynamic ${language === 'ar' ? 'font-arabic' : 'font-sans'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
                {/* Navbar */}
                <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-gray-200">
                    <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                        <div
                            className="flex items-center gap-3 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-primary rounded-lg p-1"
                            onClick={() => navigate('/')}
                            tabIndex={0}
                            onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
                            role="button"
                            aria-label="Go to Dashboard"
                        >
                            <Logo size={36} className="shadow-sm group-hover:scale-105 transition-transform" />
                            <span className="font-bold text-text-main text-lg tracking-tight hidden sm:block">PixelForge</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setHistoryOpen(true)}
                                className="p-2 rounded-lg text-text-muted hover:bg-gray-100 hover:text-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
                                title="Session History (Shift+H)"
                                aria-label="Session History"
                            >
                                <HistoryIcon size={20} />
                            </button>

                            <button
                                onClick={() => setAboutOpen(true)}
                                className="p-2 rounded-lg text-text-muted hover:bg-gray-100 hover:text-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                                title="About PixelForge"
                                aria-label="About"
                            >
                                <Info size={20} />
                            </button>

                            <button
                                onClick={() => ShortcutEventBus.emit('ui.shortcuts.open')}
                                className="p-2 rounded-lg text-text-muted hover:bg-gray-100 hover:text-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 hidden sm:block"
                                title="Keyboard Shortcuts (?)"
                                aria-label="Keyboard Shortcuts"
                            >
                                <Keyboard size={20} />
                            </button>

                            <div className="h-4 w-px bg-gray-300 mx-1"></div>

                            <button
                                onClick={toggleLanguage}
                                className="p-2 rounded-lg text-text-muted hover:bg-gray-100 hover:text-text-main transition-colors flex items-center gap-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                                aria-label="Toggle Language"
                            >
                                <Languages size={18} />
                                {language === 'en' ? 'Arabic' : 'English'}
                            </button>
                            <a
                                href="https://github.com/google-gemini/generative-ai-js"
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 rounded-lg text-text-muted hover:bg-gray-100 hover:text-text-main transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                                aria-label="GitHub Repository"
                            >
                                <Github size={20} />
                            </a>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main>
                    {children}
                </main>

                {/* Brand Footer */}
                <BrandFooter language={language} />

                {/* Global Overlays - Lazy Loaded */}
                <Suspense fallback={null}>
                    <SessionRestoreModal />
                    <SessionHistorySidebar isOpen={historyOpen} onClose={() => setHistoryOpen(false)} />
                    <AboutDialog isOpen={aboutOpen} onClose={() => setAboutOpen(false)} language={language} />
                    <ShortcutsModal />

                    {/* Dev Tools */}
                    <EventDevPanel />
                    <DebugPanel />
                    <InteractionMetricsOverlay />
                </Suspense>
            </div>
        </CommandPaletteProvider>
    );
};
