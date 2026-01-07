/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export type ShortcutScope = 'global' | string;

export type ShortcutContextRule =
    | 'notTyping'
    | 'modalClosed'
    | 'modalOpen'
    | 'toolActive:promptToImage'
    | 'toolActive:upscaler'
    | 'toolActive:enhancer'
    | 'toolActive:conceptExpander'
    | 'toolActive:vis'
    | 'toolActive:mockupForge'
    | 'routeMatches:dev-studio'
    | string;

export type ShortcutActionId = string;

export interface ShortcutDefinition {
    id: string;
    title: string;
    description?: string;
    category: 'Global' | 'Navigation' | 'Tool' | 'Workspace' | 'Action';
    keys: string; // "shift+h", "$mod+k"
    when?: ShortcutContextRule[];
    action: ShortcutActionId;
    scope: ShortcutScope;
    order?: number;
    isDiscoverable?: boolean;
    isUserRemappable?: boolean;
}

export interface ShortcutRegistryEntry extends ShortcutDefinition {
    // Runtime properties can be added here
}

export type ShortcutRegistryMap = Record<string, ShortcutRegistryEntry>;
