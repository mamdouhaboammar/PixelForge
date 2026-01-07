/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutDefinition } from '../../core/shortcuts/ShortcutTypes';

export const mockupShortcuts: ShortcutDefinition[] = [
    {
        id: 'tool.mockup.render',
        title: 'Render Mockup',
        category: 'Tool',
        keys: '$mod+Enter',
        when: ['toolActive:mockup-forge', 'notTyping'],
        action: 'tool.mockup.render',
        scope: 'tool:mockup-forge',
        isDiscoverable: true,
    },
    {
        id: 'tool.mockup.newScene',
        title: 'New Scene',
        category: 'Tool',
        keys: 'n',
        when: ['toolActive:mockup-forge', 'notTyping'],
        action: 'tool.mockup.newScene',
        scope: 'tool:mockup-forge',
        isDiscoverable: true,
    },
    {
        id: 'tool.mockup.uploadDesign',
        title: 'Upload Design',
        category: 'Tool',
        keys: '$mod+u',
        when: ['toolActive:mockup-forge', 'notTyping'],
        action: 'tool.mockup.uploadDesign',
        scope: 'tool:mockup-forge',
        isDiscoverable: true,
    },
    {
        id: 'tool.mockup.toggleWrap',
        title: 'Toggle Wrap Mode',
        category: 'Tool',
        keys: 'shift+w',
        when: ['toolActive:mockup-forge', 'notTyping'],
        action: 'tool.mockup.toggleWrap',
        scope: 'tool:mockup-forge',
        isDiscoverable: true,
    },
];
