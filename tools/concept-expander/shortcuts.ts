/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutDefinition } from '../../core/shortcuts/ShortcutTypes';

export const conceptExpanderShortcuts: ShortcutDefinition[] = [
    {
        id: 'tool.concept.expand',
        title: 'Expand Concepts',
        category: 'Tool',
        keys: '$mod+Enter',
        when: ['toolActive:concept-expander', 'notTyping'],
        action: 'tool.concept.expand',
        scope: 'tool:concept-expander',
        isDiscoverable: true,
    },
    {
        id: 'tool.concept.new',
        title: 'New Concept',
        category: 'Tool',
        keys: 'n',
        when: ['toolActive:concept-expander', 'notTyping'],
        action: 'tool.concept.new',
        scope: 'tool:concept-expander',
        isDiscoverable: true,
    },
    {
        id: 'tool.concept.duplicate',
        title: 'Duplicate Concept',
        category: 'Tool',
        keys: 'shift+n',
        when: ['toolActive:concept-expander', 'notTyping'],
        action: 'tool.concept.duplicate',
        scope: 'tool:concept-expander',
        isDiscoverable: true,
    },
    {
        id: 'tool.concept.next',
        title: 'Next concept',
        category: 'Navigation',
        keys: 'k',
        when: ['toolActive:concept-expander', 'notTyping'],
        action: 'tool.concept.next',
        scope: 'tool:concept-expander',
        isDiscoverable: true,
    },
    {
        id: 'tool.concept.prev',
        title: 'Previous concept',
        category: 'Navigation',
        keys: 'j',
        when: ['toolActive:concept-expander', 'notTyping'],
        action: 'tool.concept.prev',
        scope: 'tool:concept-expander',
        isDiscoverable: true,
    },
];
