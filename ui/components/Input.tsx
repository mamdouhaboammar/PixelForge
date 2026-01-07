/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Input Component
 * 
 * Simple input primitive without label wrapper.
 * For full form fields with label, use TextField instead.
 */

import React, { forwardRef, useId } from 'react';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputVariant = 'default' | 'error' | 'success';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
    /** Size variant */
    size?: InputSize;
    /** Visual variant */
    variant?: InputVariant;
    /** Left icon */
    leftIcon?: React.ReactNode;
    /** Right icon */
    rightIcon?: React.ReactNode;
    /** Full width */
    fullWidth?: boolean;
}

const sizeClasses: Record<InputSize, string> = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-5 py-3.5 text-lg',
};

const iconSizeClasses: Record<InputSize, string> = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
};

const variantClasses: Record<InputVariant, string> = {
    default: 'border-[var(--border-default)] focus:border-[var(--focus-ring)] focus:ring-[var(--focus-ring)]',
    error: 'border-[var(--border-error)] focus:ring-[var(--border-error)]',
    success: 'border-[var(--border-success)] focus:ring-[var(--border-success)]',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(({
    size = 'md',
    variant = 'default',
    leftIcon,
    rightIcon,
    fullWidth = false,
    className = '',
    disabled,
    ...props
}, ref) => {
    const inputClasses = [
        // Base
        'rounded-lg border transition-all duration-200',
        sizeClasses[size],
        fullWidth ? 'w-full' : '',

        // Colors - using CSS variables for consistency
        'bg-[var(--bg-surface)]',
        'text-[var(--text-primary)]',
        'placeholder:text-[var(--text-muted)]',

        // Variant border
        variantClasses[variant],

        // Focus
        'focus:outline-none focus:ring-2 focus:ring-offset-2',

        // Disabled
        'disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed disabled:opacity-75',

        // Icon padding
        leftIcon ? 'pl-10' : '',
        rightIcon ? 'pr-10' : '',

        className,
    ].filter(Boolean).join(' ');

    if (!leftIcon && !rightIcon) {
        return (
            <input
                ref={ref}
                disabled={disabled}
                className={inputClasses}
                {...props}
            />
        );
    }

    return (
        <div className={`relative ${fullWidth ? 'w-full' : 'inline-block'}`}>
            {leftIcon && (
                <div className={`
                    absolute left-3 top-1/2 -translate-y-1/2 
                    text-[var(--text-muted)]
                    ${iconSizeClasses[size]}
                    pointer-events-none
                `}>
                    {leftIcon}
                </div>
            )}

            <input
                ref={ref}
                disabled={disabled}
                className={inputClasses}
                {...props}
            />

            {rightIcon && (
                <div className={`
                    absolute right-3 top-1/2 -translate-y-1/2
                    text-[var(--text-muted)]
                    ${iconSizeClasses[size]}
                    pointer-events-none
                `}>
                    {rightIcon}
                </div>
            )}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
