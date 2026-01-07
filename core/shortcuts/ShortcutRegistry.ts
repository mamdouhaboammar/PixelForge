/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutRegistryEntry, ShortcutRegistryMap } from './ShortcutTypes';

// Import tool shortcuts
import { promptToImageShortcuts } from '../../tools/prompt-to-image/shortcuts';
import { upscalerShortcuts } from '../../tools/smart-upscaler/shortcuts';
import { enhancerShortcuts } from '../../tools/image-enhancer/shortcuts';
import { conceptExpanderShortcuts } from '../../tools/concept-expander/shortcuts';
import { visShortcuts } from '../../tools/vis/shortcuts';
import { mockupShortcuts } from '../../tools/mockup-forge/shortcuts';
import { stageShortcuts } from '../../modules/stage/shortcuts';

const defaultShortcuts: ShortcutRegistryEntry[] = [
    // --- Global ---
    {
        id: 'global.help',
        title: 'Keyboard Shortcuts',
        category: 'Global',
        keys: '?',
        action: 'ui.shortcuts.open',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'global.commandPalette',
        title: 'Command Palette',
        category: 'Global',
        keys: '$mod+k',
        action: 'commandPalette.open',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'global.search',
        title: 'Search / Command',
        category: 'Global',
        keys: '/',
        when: ['notTyping'],
        action: 'commandPalette.openSearch', // specific action to focus search
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'global.esc',
        title: 'Close Modal / Cancel',
        category: 'Global',
        keys: 'Escape',
        action: 'ui.cancel',
        scope: 'global',
        isDiscoverable: false, // Too common to list?
    },

    // --- Navigation ---
    {
        id: 'nav.dashboard',
        title: 'Go to Dashboard',
        category: 'Navigation',
        keys: 'g d',
        when: ['notTyping'],
        action: 'nav.goDashboard',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'nav.history',
        title: 'Toggle History',
        category: 'Global',
        keys: 'shift+h',
        action: 'ui.history.toggle',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'nav.language',
        title: 'Toggle Language',
        category: 'Global',
        keys: 'shift+l',
        action: 'i18n.toggle',
        scope: 'global',
        isDiscoverable: true,
    },

    // --- Tool Navigation ---
    {
        id: 'nav.promptToImage',
        title: 'Go to Prompt to Image',
        category: 'Navigation',
        keys: 'g p',
        when: ['notTyping'],
        action: 'nav.goPromptToImage',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'nav.upscaler',
        title: 'Go to Upscaler',
        category: 'Navigation',
        keys: 'g u',
        when: ['notTyping'],
        action: 'nav.goUpscaler',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'nav.enhancer',
        title: 'Go to Enhancer',
        category: 'Navigation',
        keys: 'g e',
        when: ['notTyping'],
        action: 'nav.goEnhancer',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'nav.mockup',
        title: 'Go to Mockup Forge',
        category: 'Navigation',
        keys: 'g m',
        when: ['notTyping'],
        action: 'nav.goMockup',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'nav.vis',
        title: 'Go to VIS',
        category: 'Navigation',
        keys: 'g v',
        when: ['notTyping'],
        action: 'nav.goVis',
        scope: 'global',
        isDiscoverable: true,
    },

    // --- Workspace ---
    {
        id: 'workspace.undo',
        title: 'Undo',
        category: 'Workspace',
        keys: '$mod+z',
        when: ['notTyping'],
        action: 'workspace.undo',
        scope: 'global',
        isDiscoverable: true,
    },
    {
        id: 'workspace.redo',
        title: 'Redo',
        category: 'Workspace',
        keys: '$mod+shift+z',
        when: ['notTyping'],
        action: 'workspace.redo',
        scope: 'global',
        isDiscoverable: true,
    },
];

// Combine all shortcuts
const allShortcuts = [
    ...defaultShortcuts,
    ...promptToImageShortcuts,
    ...upscalerShortcuts,
    ...enhancerShortcuts,
    ...conceptExpanderShortcuts,
    ...visShortcuts,
    ...mockupShortcuts,
    ...stageShortcuts,
];

export const ShortcutRegistry: ShortcutRegistryMap = allShortcuts.reduce((acc, shortcut) => {
    acc[shortcut.id] = shortcut;
    return acc;
}, {} as ShortcutRegistryMap);

export const getAllShortcuts = (): ShortcutRegistryEntry[] => Object.values(ShortcutRegistry);
export const getShortcutsByCategory = (category: string) => getAllShortcuts().filter(s => s.category === category);
