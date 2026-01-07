/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutDefinition } from '../../core/shortcuts/ShortcutTypes';

export const enhancerShortcuts: ShortcutDefinition[] = [
    {
        id: 'tool.enhancer.enhance',
        title: 'Enhance Image',
        category: 'Tool',
        keys: '$mod+Enter',
        when: ['toolActive:image-enhancer', 'notTyping'],
        action: 'tool.enhancer.enhance',
        scope: 'tool:image-enhancer',
        isDiscoverable: true,
    },
    {
        id: 'tool.enhancer.reset',
        title: 'Reset Controls',
        category: 'Tool',
        keys: 'r',
        when: ['toolActive:image-enhancer', 'notTyping'],
        action: 'tool.enhancer.reset',
        scope: 'tool:image-enhancer',
        isDiscoverable: true,
    },
    {
        id: 'tool.enhancer.compare',
        title: 'Toggle Before/After',
        category: 'Tool',
        keys: 'b',
        when: ['toolActive:image-enhancer', 'notTyping'],
        action: 'tool.enhancer.toggleCompare',
        scope: 'tool:image-enhancer',
        isDiscoverable: true,
    },
];
