/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { KeyboardEvent } from 'react';

export interface ARIAProps {
    label?: string;
    role?: React.AriaRole;
    onClick?: () => void;
    disabled?: boolean;
    expanded?: boolean;
    selected?: boolean;
}

export function useARIA(props: ARIAProps) {
    const onKeyDown = (e: KeyboardEvent) => {
        if (props.disabled) return;
        
        // Trigger on Enter or Space
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            props.onClick?.();
        }
    };

    return {
        role: props.role || 'button',
        'aria-label': props.label,
        'aria-disabled': props.disabled,
        'aria-expanded': props.expanded,
        'aria-selected': props.selected,
        tabIndex: props.disabled ? -1 : 0,
        onKeyDown,
        onClick: props.disabled ? undefined : props.onClick,
        className: `focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg transition-shadow ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`
    };
}