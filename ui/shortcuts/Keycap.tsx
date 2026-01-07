/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { formatShortcut } from '../../core/shortcuts/ShortcutFormatter';

interface KeycapProps {
    keys: string; // e.g., "$mod+Shift+K"
    size?: 'sm' | 'md' | 'lg';
}

export const Keycap: React.FC<KeycapProps> = ({ keys, size = 'md' }) => {
    // Format returns array like ["⌘", "⇧", "K"]
    const parts = formatShortcut(keys);

    const baseStyles = "inline-flex items-center justify-center font-mono text-gray-700 bg-gray-100 border border-gray-300 rounded shadow-[0_1px_0_0_rgba(0,0,0,0.1)]";

    const sizeStyles = {
        sm: "h-5 min-w-[1.25rem] text-[10px] px-1 mx-0.5",
        md: "h-6 min-w-[1.5rem] text-xs px-1.5 mx-0.5",
        lg: "h-8 min-w-[2rem] text-sm px-2 mx-1",
    };

    return (
        <div className="flex items-center flex-wrap gap-1">
            {parts.map((part, index) => (
                <React.Fragment key={index}>
                    <kbd className={`${baseStyles} ${sizeStyles[size]}`}>
                        {part}
                    </kbd>
                    {/* Optional: Add + separator if desired, but standard UI often just spaces them */}
                </React.Fragment>
            ))}
        </div>
    );
};
