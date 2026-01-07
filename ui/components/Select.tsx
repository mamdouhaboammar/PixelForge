/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Select Component
 * 
 * Accessible select primitive with token-based styling.
 */

import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectVariant = 'default' | 'error';

export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
    /** Options array */
    options: SelectOption[];
    /** Placeholder text */
    placeholder?: string;
    /** Size variant */
    size?: SelectSize;
    /** Visual variant */
    variant?: SelectVariant;
    /** Full width */
    fullWidth?: boolean;
}

const sizeClasses: Record<SelectSize, string> = {
    sm: 'px-3 py-1.5 text-sm pr-8',
    md: 'px-4 py-2.5 text-base pr-10',
    lg: 'px-5 py-3.5 text-lg pr-12',
};

const iconSizeClasses: Record<SelectSize, string> = {
    sm: 'w-4 h-4 right-2',
    md: 'w-5 h-5 right-3',
    lg: 'w-6 h-6 right-3',
};

const variantClasses: Record<SelectVariant, string> = {
    default: 'border-[var(--border-default)] focus:border-[var(--focus-ring)] focus:ring-[var(--focus-ring)]',
    error: 'border-[var(--border-error)] focus:ring-[var(--border-error)]',
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({
    options,
    placeholder,
    size = 'md',
    variant = 'default',
    fullWidth = false,
    className = '',
    disabled,
    value,
    ...props
}, ref) => {
    const selectClasses = [
        // Base
        'appearance-none rounded-lg border transition-all duration-200 cursor-pointer',
        sizeClasses[size],
        fullWidth ? 'w-full' : '',

        // Colors
        'bg-[var(--bg-surface)]',
        'text-[var(--text-primary)]',

        // Variant border
        variantClasses[variant],

        // Focus
        'focus:outline-none focus:ring-2 focus:ring-offset-2',

        // Disabled
        'disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed disabled:opacity-75',

        className,
    ].filter(Boolean).join(' ');

    const hasValue = value !== undefined && value !== '';

    return (
        <div className={`relative ${fullWidth ? 'w-full' : 'inline-block'}`}>
            <select
                ref={ref}
                disabled={disabled}
                value={value}
                className={`${selectClasses} ${!hasValue && placeholder ? 'text-[var(--text-muted)]' : ''}`}
                {...props}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                        disabled={option.disabled}
                    >
                        {option.label}
                    </option>
                ))}
            </select>

            <ChevronDown
                className={`
                    absolute top-1/2 -translate-y-1/2 pointer-events-none
                    text-[var(--text-muted)]
                    ${iconSizeClasses[size]}
                `}
            />
        </div>
    );
});

Select.displayName = 'Select';

export default Select;
