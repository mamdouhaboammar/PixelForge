/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useRef, useEffect } from 'react';
import { useShortcutsModal } from './useShortcutsModal';
import { ShortcutRow } from './ShortcutRow';
import { ShortcutSearch } from './ShortcutSearch';

// Use a portal in a real app, typically.
import { createPortal } from 'react-dom';

export const ShortcutsModal: React.FC = () => {
    const {
        isOpen,
        closeModal,
        searchQuery,
        setSearchQuery,
        activeCategory,
        setActiveCategory,
        categories,
        shortcutsByCategory
    } = useShortcutsModal();

    const modalRef = useRef<HTMLDivElement>(null);

    // Focus trap and outside click handling - basic version
    // In prod use @floating-ui/react useDismiss, useRole, useClick, etc.
    useEffect(() => {
        if (isOpen && modalRef.current) {
            modalRef.current.focus();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const content = (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={closeModal}>
            <div
                ref={modalRef}
                className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
                role="dialog"
                aria-label="Keyboard Shortcuts"
                aria-modal="true"
                tabIndex={-1}
            >
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="text-lg font-semibold text-gray-900">Keyboard Shortcuts</h2>
                    <button
                        onClick={closeModal}
                        className="text-gray-500 hover:text-gray-700 p-1 rounded-md transition-colors"
                    >
                        <span className="sr-only">Close</span>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-4 bg-gray-50 border-b">
                    <ShortcutSearch value={searchQuery} onChange={setSearchQuery} />

                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors
                  ${activeCategory === cat
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 scroll-smooth">
                    {Object.entries(shortcutsByCategory).map(([category, shortcuts]) => (
                        <div key={category} className="mb-6 last:mb-2">
                            <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider sticky top-0 bg-white/95 backdrop-blur py-2 z-10 w-full">
                                {category}
                            </h3>
                            <div className="space-y-1">
                                {shortcuts.map(shortcut => (
                                    <ShortcutRow key={shortcut.id} shortcut={shortcut} />
                                ))}
                            </div>
                        </div>
                    ))}

                    {Object.keys(shortcutsByCategory).length === 0 && (
                        <div className="text-center py-10 text-gray-500">
                            No shortcuts found matching "{searchQuery}"
                        </div>
                    )}
                </div>

                <div className="p-3 border-t bg-gray-50 text-xs text-center text-gray-500">
                    Press <kbd className="font-sans px-1 py-0.5 bg-white border rounded">Esc</kbd> to close
                </div>
            </div>
        </div>
    );

    return typeof document !== 'undefined'
        ? createPortal(content, document.body)
        : null;
};
