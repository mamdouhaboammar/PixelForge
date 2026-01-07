/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { KBarProvider, KBarPortal, KBarPositioner, KBarAnimator, KBarSearch, KBarResults, useMatches } from 'kbar';
import { getKbarActions } from './CommandPaletteActions';

// Result Item Component
const RenderResults = () => {
    const { results } = useMatches();

    return (
        <KBarResults
            items={results}
            onRender={({ item, active }) => (
                typeof item === 'string' ? (
                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50 border-b border-t first:border-t-0">
                        {item}
                    </div>
                ) : (
                    <div
                        className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors border-l-4
              ${active
                                ? 'bg-blue-50 border-blue-500 text-gray-900'
                                : 'bg-white border-transparent text-gray-700 hover:bg-gray-50'
                            }`}
                    >
                        <div className="flex flex-col">
                            <span className="text-sm font-medium">{item.name}</span>
                            {item.subtitle && <span className="text-xs text-gray-500">{item.subtitle}</span>}
                        </div>
                        {item.shortcut && (
                            <div className="flex gap-1">
                                {item.shortcut.map((key, i) => (
                                    <kbd key={i} className="px-1.5 py-0.5 text-xs font-mono bg-gray-100 border border-gray-200 rounded">
                                        {key}
                                    </kbd>
                                ))}
                            </div>
                        )}
                    </div>
                )
            )}
        />
    );
};

export const CommandPaletteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // We can eventually subscribe to registry changes to update actions if needed
    const actions = getKbarActions();

    return (
        <KBarProvider actions={actions}>
            <KBarPortal>
                <KBarPositioner className="fixed inset-0 z-[10000] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[15vh] p-4">
                    <KBarAnimator className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden ring-1 ring-black/5">
                        <div className="p-4 border-b">
                            <div className="flex items-center gap-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <KBarSearch className="flex-1 text-lg outline-none text-gray-900 placeholder-gray-400 bg-transparent" placeholder="Type a command or search..." />
                                <kbd className="px-2 py-0.5 text-xs text-gray-500 bg-gray-100 border rounded">ESC</kbd>
                            </div>
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                            <RenderResults />
                        </div>
                    </KBarAnimator>
                </KBarPositioner>
            </KBarPortal>
            {children}
        </KBarProvider>
    );
};
