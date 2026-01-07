/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Button Component
 * 
 * Enhanced button with all required states and disabledReason support.
 * Uses semantic tokens for consistent styling.
 */

import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Visual variant */
    variant?: ButtonVariant;
    /** Size variant */
    size?: ButtonSize;
    /** Show loading spinner */
    isLoading?: boolean;
    /** Loading text (optional) */
    loadingText?: string;
    /** Left icon */
    leftIcon?: React.ReactNode;
    /** Right icon */
    rightIcon?: React.ReactNode;
    /** Why is this button disabled? Shown as tooltip/text */
    disabledReason?: string;
    /** Full width button */
    fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    destructive: 'btn-destructive',
    outline: 'btn-outline',
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-sm gap-1.5',
    md: 'px-5 py-2.5 text-base gap-2',
    lg: 'px-7 py-3.5 text-lg gap-2.5',
    icon: 'p-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    loadingText,
    leftIcon,
    rightIcon,
    disabledReason,
    fullWidth = false,
    disabled,
    className = '',
    type = 'button',
    ...props
}, ref) => {
    const isDisabled = disabled || isLoading;

    const buttonClasses = `
        inline-flex items-center justify-center
        font-medium rounded-xl
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] focus:ring-offset-2
        active:scale-[0.98]
        disabled:cursor-not-allowed disabled:opacity-75 disabled:active:scale-100
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
    `.trim().replace(/\s+/g, ' ');

    return (
        <div className={`inline-flex flex-col ${fullWidth ? 'w-full' : ''}`}>
            <button
                ref={ref}
                type={type}
                disabled={isDisabled}
                className={buttonClasses}
                aria-busy={isLoading}
                {...props}
            >
                {/* Loading spinner */}
                {isLoading && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                )}

                {/* Left icon (not shown when loading) */}
                {!isLoading && leftIcon && (
                    <span className="flex-shrink-0">{leftIcon}</span>
                )}

                {/* Content */}
                {size !== 'icon' && (
                    <span>
                        {isLoading ? (loadingText || 'Loading...') : children}
                    </span>
                )}

                {/* Icon-only button shows children as icon */}
                {size === 'icon' && !isLoading && children}

                {/* Right icon */}
                {!isLoading && rightIcon && (
                    <span className="flex-shrink-0">{rightIcon}</span>
                )}
            </button>

            {/* Disabled reason */}
            {isDisabled && disabledReason && (
                <span className="mt-1.5 text-xs text-[var(--text-muted)] italic">
                    {disabledReason}
                </span>
            )}
        </div>
    );
});

Button.displayName = 'Button';

/**
 * Icon Button - Convenience wrapper for icon-only buttons
 */
export const IconButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, 'size'>>(
    (props, ref) => <Button ref={ref} size="icon" {...props} />
);

IconButton.displayName = 'IconButton';

export default Button;
