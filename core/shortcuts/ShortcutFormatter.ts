/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

// @ts-ignore - tinykeys has type resolution issues with package.json exports
import { parseKeybinding } from 'tinykeys';

export const isMac =
    typeof navigator !== 'undefined' &&
    navigator.platform.toUpperCase().indexOf('MAC') >= 0;

export const formatShortcut = (keys: string): string[] => {
    // Resolves $mod to Cmd or Ctrl
    const resolvedKeys = keys.replace(/\$mod/g, isMac ? 'Meta' : 'Control');

    // Use tinykeys to parse (it returns an array of arrays for sequences, we handle simple ones for UI)
    const parsed = parseKeybinding(resolvedKeys);

    // Flatten for simple display (tinykeys structure is [[Key, Key], [Key]])
    // We want to return ["Cmd", "K"] or ["G", "Then", "D"]

    if (!parsed || parsed.length === 0) return [keys];

    // parseKeybinding returns KeyBindingPress[] = [mods: string[], key: string | RegExp][]
    // After flat(), we can get: string[] (mods), string (key), or RegExp (key pattern)
    // We need to deeply flatten and filter for strings only
    const flattened = parsed.flat(2); // Depth 2 to ensure all nested arrays are flattened

    return flattened
        .filter((part: unknown): part is string => typeof part === 'string')
        .map((part: string) => {
            if (part === 'Meta') return '⌘';
            if (part === 'Control') return 'Ctrl';
            if (part === 'Shift') return '⇧';
            if (part === 'Alt') return 'Alt';
            if (part === 'Enter') return '⏎';
            if (part === 'Escape') return 'Esc';
            if (part === ' ') return 'Space';
            return part.toUpperCase();
        });
};

export const normalizeKeys = (keys: string): string => {
    // react-hotkeys-hook handles $mod, but we can pre-process if needed.
    return keys;
};
