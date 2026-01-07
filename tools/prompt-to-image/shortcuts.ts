/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutDefinition } from '../../core/shortcuts/ShortcutTypes';

export const promptToImageShortcuts: ShortcutDefinition[] = [
    {
        id: 'tool.promptToImage.generate',
        title: 'Generate Image',
        category: 'Tool',
        keys: '$mod+Enter',
        when: ['toolActive:prompt-to-image', 'notTyping'],
        action: 'tool.promptToImage.generate',
        scope: 'tool:prompt-to-image',
        isDiscoverable: true,
    },
    {
        id: 'tool.promptToImage.generateQuick',
        title: 'Generate (Quick)',
        category: 'Tool',
        keys: 'g',
        when: ['toolActive:prompt-to-image', 'notTyping', 'modalClosed'],
        action: 'tool.promptToImage.generate',
        scope: 'tool:prompt-to-image',
        isDiscoverable: true,
    },
    {
        id: 'tool.promptToImage.focusPrompt',
        title: 'Focus Prompt',
        category: 'Tool',
        keys: '$mod+/',
        when: ['toolActive:prompt-to-image'],
        action: 'tool.promptToImage.focusPrompt',
        scope: 'tool:prompt-to-image',
        isDiscoverable: true,
    },
    {
        id: 'tool.promptToImage.toggleVariations',
        title: 'Toggle Variations',
        category: 'Tool',
        keys: 'v',
        when: ['toolActive:prompt-to-image', 'notTyping'],
        action: 'tool.toggleVariations',
        scope: 'tool:prompt-to-image',
        isDiscoverable: true,
    },
];
