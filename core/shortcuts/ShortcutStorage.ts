/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutRegistryEntry } from './ShortcutTypes';

const STORAGE_KEY = 'pixelforge_shortcuts_v1';

export const ShortcutStorage = {
    getOverrides: (): Record<string, string> => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            return stored ? JSON.parse(stored) : {};
        } catch (e) {
            console.error('Failed to load shortcut overrides', e);
            return {};
        }
    },

    saveOverrides: (overrides: Record<string, string>) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
        } catch (e) {
            console.error('Failed to save shortcut overrides', e);
        }
    },

    // Future: methods to reset, specific key update, etc.
};
