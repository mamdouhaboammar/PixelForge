/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - TextField Component
 * 
 * A fully accessible text input with all required states:
 * - Label (required)
 * - Hint text (optional)
 * - Error message
 * - Disabled reason
 * - Focus ring
 * - Correct contrast ALWAYS
 * 
 * Usage:
 * ```tsx
 * <TextField
 *   label="Email Address"
 *   hint="We'll never share your email"
 *   error={errors.email}
 *   disabled={isLoading}
 *   disabledReason="Please wait while saving..."
 * />
 * ```
 */

import React, { forwardRef, useId } from 'react';
import { AlertCircle, Info } from 'lucide-react';

export interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
    /** Label text (required for accessibility) */
    label: string;
    /** Helper text shown below input */
    hint?: string;
    /** Error message - shows error state when present */
    error?: string;
    /** Why is this field disabled? Shows when disabled */
    disabledReason?: string;
    /** Size variant */
    size?: 'sm' | 'md' | 'lg';
    /** Left icon */
    leftIcon?: React.ReactNode;
    /** Right icon */
    rightIcon?: React.ReactNode;
    /** Hide label visually (still accessible to screen readers) */
    hideLabel?: boolean;
    /** Full width */
    fullWidth?: boolean;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(({
    label,
    hint,
    error,
    disabledReason,
    size = 'md',
    leftIcon,
    rightIcon,
    hideLabel = false,
    fullWidth = true,
    className = '',
    disabled,
    id: providedId,
    ...props
}, ref) => {
    // Generate unique IDs for accessibility
    const autoId = useId();
    const inputId = providedId || autoId;
    const hintId = `${inputId}-hint`;
    const errorId = `${inputId}-error`;

    const hasError = Boolean(error);
    const isDisabled = Boolean(disabled);
    const showDisabledReason = isDisabled && disabledReason;

    // Size variants
    const sizeClasses = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2.5 text-base',
        lg: 'px-5 py-3.5 text-lg',
    };

    const iconSizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
    };

    // Dynamic classes based on state
    const inputClasses = [
        // Base
        'w-full rounded-lg border transition-all duration-200',
        sizeClasses[size],

        // Colors - using CSS variables for consistency
        'bg-[var(--bg-surface)]',
        'text-[var(--text-primary)]',
        'placeholder:text-[var(--text-muted)]',

        // Border states
        hasError
            ? 'border-[var(--border-error)] focus:ring-[var(--border-error)]'
            : 'border-[var(--border-default)] focus:border-[var(--focus-ring)] focus:ring-[var(--focus-ring)]',

        // Focus
        'focus:outline-none focus:ring-2 focus:ring-offset-2',

        // Disabled
        'disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed disabled:opacity-75',

        // Icon padding
        leftIcon ? 'pl-10' : '',
        rightIcon || hasError ? 'pr-10' : '',
    ].filter(Boolean).join(' ');

    return (
        <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
            {/* Label */}
            <label
                htmlFor={inputId}
                className={`
                    block text-sm font-medium mb-1.5
                    text-[var(--text-secondary)]
                    ${hideLabel ? 'sr-only' : ''}
                `}
            >
                {label}
                {props.required && (
                    <span className="text-[var(--text-error)] ml-1" aria-hidden="true">*</span>
                )}
            </label>

            {/* Input wrapper for icons */}
            <div className="relative">
                {/* Left icon */}
                {leftIcon && (
                    <div className={`
                        absolute left-3 top-1/2 -translate-y-1/2 
                        text-[var(--text-muted)]
                        ${iconSizeClasses[size]}
                    `}>
                        {leftIcon}
                    </div>
                )}

                {/* Input */}
                <input
                    ref={ref}
                    id={inputId}
                    disabled={disabled}
                    aria-invalid={hasError}
                    aria-describedby={[
                        hint ? hintId : '',
                        error ? errorId : '',
                    ].filter(Boolean).join(' ') || undefined}
                    className={inputClasses}
                    {...props}
                />

                {/* Right icon or error icon */}
                {(rightIcon || hasError) && (
                    <div className={`
                        absolute right-3 top-1/2 -translate-y-1/2
                        ${hasError ? 'text-[var(--text-error)]' : 'text-[var(--text-muted)]'}
                        ${iconSizeClasses[size]}
                    `}>
                        {hasError ? <AlertCircle className={iconSizeClasses[size]} /> : rightIcon}
                    </div>
                )}
            </div>

            {/* Hint text */}
            {hint && !hasError && !showDisabledReason && (
                <p
                    id={hintId}
                    className="mt-1.5 text-sm text-[var(--text-muted)] flex items-center gap-1"
                >
                    <Info className="w-3.5 h-3.5 flex-shrink-0" />
                    {hint}
                </p>
            )}

            {/* Error message */}
            {hasError && (
                <p
                    id={errorId}
                    className="mt-1.5 text-sm text-[var(--text-error)] flex items-center gap-1"
                    role="alert"
                >
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {error}
                </p>
            )}

            {/* Disabled reason */}
            {showDisabledReason && (
                <p className="mt-1.5 text-sm text-[var(--text-muted)] italic flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 flex-shrink-0" />
                    {disabledReason}
                </p>
            )}
        </div>
    );
});

TextField.displayName = 'TextField';

export default TextField;
