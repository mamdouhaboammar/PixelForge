/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ShortcutRegistryEntry } from '../../core/shortcuts/ShortcutTypes';

export const iconsmithShortcuts: ShortcutRegistryEntry[] = [
  {
    id: 'iconsmith.generate',
    title: 'Generate Icon',
    category: 'Tool',
    keys: '$mod+Enter',
    action: 'iconsmith.generate',
    scope: 'icon-smith',
    description: 'Generate icon from current prompt',
    isDiscoverable: true,
  },
  {
    id: 'iconsmith.refine',
    title: 'Refine Current Icon',
    category: 'Tool',
    keys: '$mod+r',
    action: 'iconsmith.refine',
    scope: 'icon-smith',
    description: 'Refine the current icon with feedback',
    isDiscoverable: true,
  },
  {
    id: 'iconsmith.export',
    title: 'Export Icon',
    category: 'Tool',
    keys: '$mod+e',
    action: 'iconsmith.export',
    scope: 'icon-smith',
    description: 'Export current icon',
    isDiscoverable: true,
  },
  {
    id: 'iconsmith.toggleHistory',
    title: 'Toggle History Panel',
    category: 'Tool',
    keys: '$mod+h',
    action: 'iconsmith.toggleHistory',
    scope: 'icon-smith',
    description: 'Show/hide history panel',
    isDiscoverable: true,
  },
  {
    id: 'iconsmith.toggleAdvanced',
    title: 'Toggle Advanced Options',
    category: 'Tool',
    keys: '$mod+shift+a',
    action: 'iconsmith.toggleAdvanced',
    scope: 'icon-smith',
    description: 'Show/hide advanced icon options',
    isDiscoverable: false,
  },
  {
    id: 'iconsmith.cancel',
    title: 'Cancel Generation',
    category: 'Tool',
    keys: 'Escape',
    action: 'iconsmith.cancel',
    scope: 'icon-smith',
    description: 'Cancel current generation/refinement',
    isDiscoverable: false,
  },
];
