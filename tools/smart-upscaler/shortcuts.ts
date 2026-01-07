/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutDefinition } from '../../core/shortcuts/ShortcutTypes';

export const upscalerShortcuts: ShortcutDefinition[] = [
    {
        id: 'tool.upscaler.upscale',
        title: 'Upscale Image',
        category: 'Tool',
        keys: '$mod+Enter',
        when: ['toolActive:smart-upscaler', 'notTyping'],
        action: 'tool.upscaler.upscale',
        scope: 'tool:smart-upscaler',
        isDiscoverable: true,
    },
    {
        id: 'tool.upscaler.compare',
        title: 'Toggle Compare',
        category: 'Tool',
        keys: 'b',
        when: ['toolActive:smart-upscaler', 'notTyping'],
        action: 'tool.upscaler.toggleCompare',
        scope: 'tool:smart-upscaler',
        isDiscoverable: true,
    },
    {
        id: 'tool.upscaler.scale2x',
        title: 'Display Scale 2x',
        category: 'Tool',
        keys: '1',
        when: ['toolActive:smart-upscaler', 'notTyping'],
        action: 'tool.upscaler.setScale2x',
        scope: 'tool:smart-upscaler',
        isDiscoverable: true,
    },
    {
        id: 'tool.upscaler.scale4x',
        title: 'Display Scale 4x',
        category: 'Tool',
        keys: '2',
        when: ['toolActive:smart-upscaler', 'notTyping'],
        action: 'tool.upscaler.setScale4x',
        scope: 'tool:smart-upscaler',
        isDiscoverable: true,
    },
];
