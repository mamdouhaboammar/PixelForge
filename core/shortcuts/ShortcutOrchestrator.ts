/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useEffect } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { getAllShortcuts } from './ShortcutRegistry';
import { checkGuard } from './ShortcutGuards';
import { ShortcutActionId } from './ShortcutTypes';

// Simple Event Bus specific for shortcuts if main bus not available/preferred
// In real app, import the main event bus.
type ActionListener = (payload?: any) => void;
const listeners: Record<string, ActionListener[]> = {};

export const ShortcutEventBus = {
    on: (actionId: string, callback: ActionListener) => {
        if (!listeners[actionId]) listeners[actionId] = [];
        listeners[actionId].push(callback);
        return () => {
            listeners[actionId] = listeners[actionId].filter(cb => cb !== callback);
        };
    },
    emit: (actionId: string, payload?: any) => {
        if (listeners[actionId]) {
            listeners[actionId].forEach(cb => cb(payload));
        }
        // Also emit a generic 'any' event for logging?
    }
};

export const useShortcutOrchestrator = () => {
    const shortcuts = getAllShortcuts();

    shortcuts.forEach(shortcut => {
        // Determine enabled state based on guards
        // Note: react-hotkeys-hook 'enabled' prop is dynamic.
        // However, for complex guards like "routeMatches", we might want to let the hook run
        // and check the guard inside the callback to be always up to date without re-binding.

        useHotkeys(
            shortcut.keys,
            (e) => {
                // Run guards at execution time
                if (shortcut.when) {
                    const allGuardsPassed = shortcut.when.every(guard => checkGuard(guard));
                    if (!allGuardsPassed) return;
                }

                // Prevent default if it's not a browser default we want to keep
                // For now, we manually decide or prevent all.
                // e.preventDefault(); 

                console.log(`Shortcut triggered: ${shortcut.id} -> ${shortcut.action}`);
                ShortcutEventBus.emit(shortcut.action);
            },
            {
                scopes: [shortcut.scope],
                preventDefault: true, // Default to true, customizable via registry if needed later
                enableOnFormTags: false, // We rely on our own 'notTyping' guard usually, but this is a safe default from the lib
            },
            [shortcut.id, shortcut.action, shortcut.when] // Deps
        );
    });
};
