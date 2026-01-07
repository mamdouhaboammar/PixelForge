/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { ShortcutRegistryEntry } from '../../core/shortcuts/ShortcutTypes';
import { Keycap } from './Keycap';

interface ShortcutRowProps {
    shortcut: ShortcutRegistryEntry;
}

export const ShortcutRow: React.FC<ShortcutRowProps> = ({ shortcut }) => {
    return (
        <div className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 rounded-md transition-colors group">
            <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{shortcut.title}</span>
                {shortcut.description && (
                    <span className="text-xs text-gray-500">{shortcut.description}</span>
                )}
            </div>
            <div className="flex-shrink-0">
                <Keycap keys={shortcut.keys} />
            </div>
        </div>
    );
};
