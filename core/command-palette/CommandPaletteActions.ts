/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { Action } from 'kbar';
import { getAllShortcuts } from '../shortcuts/ShortcutRegistry';
import { ShortcutEventBus } from '../shortcuts/ShortcutOrchestrator';

export const getKbarActions = (): Action[] => {
    const shortcuts = getAllShortcuts();

    return shortcuts.filter(s => s.isDiscoverable).map(s => ({
        id: s.id,
        name: s.title,
        shortcut: s.keys ? s.keys.split(' ') : undefined, // kbar likes arrays for sequences
        keywords: s.description ? `${s.title} ${s.description}` : s.title,
        section: s.category,
        perform: () => {
            console.log(`Command Palette Action Triggered: ${s.id} -> ${s.action}`);
            ShortcutEventBus.emit(s.action);
        },
        // Optional: add icon based on s.id or category
    }));
};
