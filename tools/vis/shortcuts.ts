/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutDefinition } from '../../core/shortcuts/ShortcutTypes';

export const visShortcuts: ShortcutDefinition[] = [
    {
        id: 'tool.vis.generate',
        title: 'Generate Board',
        category: 'Tool',
        keys: '$mod+Enter',
        when: ['toolActive:vis', 'notTyping'],
        action: 'tool.vis.generate',
        scope: 'tool:vis',
        isDiscoverable: true,
    },
    {
        id: 'tool.vis.modeMoodboard',
        title: 'Switch to Moodboard',
        category: 'Tool',
        keys: 'm',
        when: ['toolActive:vis', 'notTyping'],
        action: 'tool.vis.setMoodboard',
        scope: 'tool:vis',
        isDiscoverable: true,
    },
    {
        id: 'tool.vis.modeStoryboard',
        title: 'Switch to Storyboard',
        category: 'Tool',
        keys: 's',
        when: ['toolActive:vis', 'notTyping'],
        action: 'tool.vis.setStoryboard',
        scope: 'tool:vis',
        isDiscoverable: true,
    },
    {
        id: 'tool.vis.export',
        title: 'Quick Export PNG',
        category: 'Tool',
        keys: '$mod+shift+e',
        when: ['toolActive:vis', 'notTyping'],
        action: 'tool.vis.exportQuick',
        scope: 'tool:vis',
        isDiscoverable: true,
    },
];
