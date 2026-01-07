/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Keyboard Shortcuts Hook
 * Provides keyboard shortcut handling for Stage module
 */

import { useEffect, useCallback, useRef } from 'react';
import { useStageStore } from '../store';

// ============================================
// Shortcut Types
// ============================================
export interface KeyboardShortcut {
    key: string;
    modifiers?: ('ctrl' | 'shift' | 'alt' | 'meta')[];
    description: string;
    descriptionAr: string;
    action: () => void;
    when?: () => boolean; // Condition for when shortcut is active
}

export interface ShortcutGroup {
    name: string;
    nameAr: string;
    shortcuts: KeyboardShortcut[];
}

// ============================================
// Check if Event Target is Editable
// ============================================
function isEditableElement(element: EventTarget | null): boolean {
    if (!element || !(element instanceof HTMLElement)) return false;

    const tagName = element.tagName.toLowerCase();
    if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return true;
    }

    if (element.isContentEditable) {
        return true;
    }

    return false;
}

// ============================================
// Parse Key Combination
// ============================================
function matchesShortcut(event: KeyboardEvent, shortcut: KeyboardShortcut): boolean {
    const key = shortcut.key.toLowerCase();
    const eventKey = event.key.toLowerCase();

    // Handle special keys
    const keyMap: Record<string, string> = {
        'escape': 'escape',
        'esc': 'escape',
        'enter': 'enter',
        'space': ' ',
        'arrowup': 'arrowup',
        'arrowdown': 'arrowdown',
        'arrowleft': 'arrowleft',
        'arrowright': 'arrowright',
    };

    const normalizedKey = keyMap[key] || key;
    const normalizedEventKey = keyMap[eventKey] || eventKey;

    if (normalizedKey !== normalizedEventKey) return false;

    const modifiers = shortcut.modifiers || [];

    const needsCtrl = modifiers.includes('ctrl');
    const needsShift = modifiers.includes('shift');
    const needsAlt = modifiers.includes('alt');
    const needsMeta = modifiers.includes('meta');

    // On Mac, use Cmd (meta), on others use Ctrl
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const hasModifier = isMac ? event.metaKey : event.ctrlKey;

    if (needsCtrl && !hasModifier) return false;
    if (needsMeta && !event.metaKey) return false;
    if (needsShift && !event.shiftKey) return false;
    if (needsAlt && !event.altKey) return false;

    // If no modifiers required, make sure none are pressed (except for special keys)
    if (modifiers.length === 0) {
        if (event.ctrlKey || event.metaKey || event.altKey) return false;
        // Shift is OK for things like '?' which requires Shift
        if (event.shiftKey && !['?', '/', '+', '_'].includes(key)) return false;
    }

    return true;
}

// ============================================
// Stage Keyboard Shortcuts Hook
// ============================================
export function useStageKeyboardShortcuts(options: {
    onOpenShortcutsModal?: () => void;
    onToggleHistoryDrawer?: () => void;
    onGoToDashboard?: () => void;
    onCloseModal?: () => void;
    onCompose?: () => void;
    onFocusSearch?: () => void;
    isModalOpen?: boolean;
    language?: 'en' | 'ar';
}) {
    const {
        onOpenShortcutsModal,
        onToggleHistoryDrawer,
        onGoToDashboard,
        onCloseModal,
        onCompose,
        onFocusSearch,
        isModalOpen = false
    } = options;

    const store = useStageStore.getState();

    // Build shortcuts list
    const shortcuts: KeyboardShortcut[] = [
        // General
        {
            key: '?',
            modifiers: ['shift'],
            description: 'Open keyboard shortcuts',
            descriptionAr: 'فتح اختصارات لوحة المفاتيح',
            action: () => onOpenShortcutsModal?.()
        },
        {
            key: 'Escape',
            description: 'Close modal',
            descriptionAr: 'إغلاق النافذة',
            action: () => onCloseModal?.(),
            when: () => isModalOpen
        },

        // History
        {
            key: 'H',
            modifiers: ['shift'],
            description: 'Toggle history drawer',
            descriptionAr: 'فتح/إغلاق سجل التاريخ',
            action: () => onToggleHistoryDrawer?.()
        },
        {
            key: 'z',
            modifiers: ['ctrl'],
            description: 'Undo',
            descriptionAr: 'تراجع',
            action: () => {
                const activeSceneId = useStageStore.getState().activeSceneId;
                if (activeSceneId) {
                    useStageStore.getState().undo(activeSceneId);
                }
            }
        },
        {
            key: 'z',
            modifiers: ['ctrl', 'shift'],
            description: 'Redo',
            descriptionAr: 'إعادة',
            action: () => {
                const activeSceneId = useStageStore.getState().activeSceneId;
                if (activeSceneId) {
                    useStageStore.getState().redo(activeSceneId);
                }
            }
        },

        // Navigation
        {
            key: 'D',
            modifiers: ['shift'],
            description: 'Go to dashboard',
            descriptionAr: 'الذهاب للوحة التحكم',
            action: () => onGoToDashboard?.()
        },

        // Actions
        {
            key: 'Enter',
            modifiers: ['ctrl'],
            description: 'Compose / Render',
            descriptionAr: 'تكوين / تصيير',
            action: () => onCompose?.()
        },

        // Search
        {
            key: '/',
            description: 'Focus search',
            descriptionAr: 'التركيز على البحث',
            action: () => onFocusSearch?.()
        }
    ];

    // Handle keydown
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        // Skip if in editable element (except for Escape)
        if (isEditableElement(event.target) && event.key !== 'Escape') {
            return;
        }

        for (const shortcut of shortcuts) {
            // Check if shortcut is active
            if (shortcut.when && !shortcut.when()) {
                continue;
            }

            if (matchesShortcut(event, shortcut)) {
                event.preventDefault();
                event.stopPropagation();
                shortcut.action();
                return;
            }
        }
    }, [shortcuts, isModalOpen]);

    // Setup listener
    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    // Return shortcuts for display in modal
    return {
        shortcuts,
        shortcutGroups: getShortcutGroups(shortcuts)
    };
}

// ============================================
// Group Shortcuts for Display
// ============================================
function getShortcutGroups(shortcuts: KeyboardShortcut[]): ShortcutGroup[] {
    return [
        {
            name: 'General',
            nameAr: 'عام',
            shortcuts: shortcuts.filter(s =>
                ['?', 'Escape'].includes(s.key)
            )
        },
        {
            name: 'History',
            nameAr: 'التاريخ',
            shortcuts: shortcuts.filter(s =>
                s.key === 'H' || (s.key === 'z' && s.modifiers?.includes('ctrl'))
            )
        },
        {
            name: 'Navigation',
            nameAr: 'التنقل',
            shortcuts: shortcuts.filter(s =>
                s.key === 'D' || s.key === '/'
            )
        },
        {
            name: 'Actions',
            nameAr: 'الإجراءات',
            shortcuts: shortcuts.filter(s =>
                s.key === 'Enter'
            )
        }
    ];
}

// ============================================
// Format Shortcut for Display
// ============================================
export function formatShortcut(shortcut: KeyboardShortcut): string {
    const isMac = typeof navigator !== 'undefined' &&
        navigator.platform.toUpperCase().indexOf('MAC') >= 0;

    const parts: string[] = [];

    if (shortcut.modifiers) {
        if (shortcut.modifiers.includes('ctrl')) {
            parts.push(isMac ? '⌘' : 'Ctrl');
        }
        if (shortcut.modifiers.includes('meta')) {
            parts.push('⌘');
        }
        if (shortcut.modifiers.includes('shift')) {
            parts.push(isMac ? '⇧' : 'Shift');
        }
        if (shortcut.modifiers.includes('alt')) {
            parts.push(isMac ? '⌥' : 'Alt');
        }
    }

    // Format key
    let keyDisplay = shortcut.key.toUpperCase();
    const keyMap: Record<string, string> = {
        'ESCAPE': 'Esc',
        'ENTER': '↵',
        'ARROWUP': '↑',
        'ARROWDOWN': '↓',
        'ARROWLEFT': '←',
        'ARROWRIGHT': '→',
        '/': '/',
        '?': '?'
    };
    keyDisplay = keyMap[keyDisplay] || keyDisplay;

    parts.push(keyDisplay);

    return parts.join(isMac ? '' : '+');
}
