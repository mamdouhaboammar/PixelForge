/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { forwardRef } from 'react';
import { Button, ButtonProps } from './Button';

/**
 * Primary Action Button
 * 
 * A semantic wrapper for the primary interaction on a page.
 * Enforces the primary semantic variant and provides consistent sizing.
 */
export const PrimaryActionButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, 'variant'>>((props, ref) => {
    return (
        <Button
            ref={ref}
            variant="primary"
            {...props}
            className={`font-bold shadow-primary-glow hover:shadow-lg transition-all active:scale-95 ${props.className || ''}`}
        />
    );
});

PrimaryActionButton.displayName = 'PrimaryActionButton';

export default PrimaryActionButton;
