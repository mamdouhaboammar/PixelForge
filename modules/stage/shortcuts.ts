/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */


import { ShortcutRegistryEntry } from '../../core/shortcuts/ShortcutTypes';

export const stageShortcuts: ShortcutRegistryEntry[] = [
    {
        id: 'stage.compose',
        title: 'Compose Scene',
        category: 'Tool',
        keys: '$mod+Enter',
        action: 'stage.compose',
        scope: 'stage',
        description: 'Render the current scene',
        isDiscoverable: true,
    },
    {
        id: 'stage.openShortcuts',
        title: 'Open Keyboard Shortcuts',
        category: 'Tool',
        keys: '?',
        action: 'ui.shortcuts.open',
        scope: 'stage',
        isDiscoverable: false,
    },
    {
        id: 'stage.history',
        title: 'Toggle History',
        category: 'Tool',
        keys: 'shift+h',
        action: 'ui.history.toggle',
        scope: 'stage',
        isDiscoverable: false,
    }
];
