/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Textarea Component
 * 
 * Multi-line text input with all accessibility features.
 * Supports auto-resize option.
 */

import React, { forwardRef, useId, useRef, useEffect, useCallback } from 'react';
import { AlertCircle, Info } from 'lucide-react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    /** Label text (required for accessibility) */
    label: string;
    /** Helper text shown below textarea */
    hint?: string;
    /** Error message - shows error state when present */
    error?: string;
    /** Why is this field disabled? Shows when disabled */
    disabledReason?: string;
    /** Auto-resize based on content */
    autoResize?: boolean;
    /** Minimum number of rows */
    minRows?: number;
    /** Maximum number of rows (for autoResize) */
    maxRows?: number;
    /** Hide label visually (still accessible to screen readers) */
    hideLabel?: boolean;
    /** Full width */
    fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
    label,
    hint,
    error,
    disabledReason,
    autoResize = false,
    minRows = 3,
    maxRows = 10,
    hideLabel = false,
    fullWidth = true,
    className = '',
    disabled,
    id: providedId,
    onChange,
    ...props
}, ref) => {
    const autoId = useId();
    const inputId = providedId || autoId;
    const hintId = `${inputId}-hint`;
    const errorId = `${inputId}-error`;

    const internalRef = useRef<HTMLTextAreaElement>(null);
    const textareaRef = (ref as React.RefObject<HTMLTextAreaElement>) || internalRef;

    const hasError = Boolean(error);
    const isDisabled = Boolean(disabled);
    const showDisabledReason = isDisabled && disabledReason;

    // Auto-resize logic
    const adjustHeight = useCallback(() => {
        const textarea = textareaRef.current;
        if (!textarea || !autoResize) return;

        // Reset height to calculate scrollHeight correctly
        textarea.style.height = 'auto';

        // Calculate line height
        const lineHeight = parseInt(getComputedStyle(textarea).lineHeight) || 24;
        const minHeight = lineHeight * minRows;
        const maxHeight = lineHeight * maxRows;

        // Set new height
        const newHeight = Math.min(Math.max(textarea.scrollHeight, minHeight), maxHeight);
        textarea.style.height = `${newHeight}px`;
    }, [autoResize, minRows, maxRows]);

    useEffect(() => {
        adjustHeight();
    }, [adjustHeight, props.value, props.defaultValue]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onChange?.(e);
        adjustHeight();
    };

    const textareaClasses = [
        // Base
        'w-full px-4 py-3 rounded-lg border transition-all duration-200 resize-none',

        // Colors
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
    ].join(' ');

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

            {/* Textarea */}
            <textarea
                ref={textareaRef as React.RefObject<HTMLTextAreaElement>}
                id={inputId}
                disabled={disabled}
                rows={minRows}
                aria-invalid={hasError}
                aria-describedby={[
                    hint ? hintId : '',
                    error ? errorId : '',
                ].filter(Boolean).join(' ') || undefined}
                className={textareaClasses}
                onChange={handleChange}
                {...props}
            />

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

Textarea.displayName = 'Textarea';

export default Textarea;
