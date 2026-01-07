/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Card Component
 * 
 * Consistent card container with elevation variants.
 */

import React from 'react';

export type CardVariant = 'flat' | 'elevated' | 'outlined';

export interface CardProps {
    /** Content of the card */
    children: React.ReactNode;
    /** Visual variant */
    variant?: CardVariant;
    /** Padding size */
    padding?: 'none' | 'sm' | 'md' | 'lg';
    /** Optional header content */
    header?: React.ReactNode;
    /** Optional footer content */
    footer?: React.ReactNode;
    /** Make card hoverable with shadow effect */
    hoverable?: boolean;
    /** Make card clickable (adds cursor and active state) */
    clickable?: boolean;
    /** Click handler */
    onClick?: () => void;
    /** Additional className */
    className?: string;
    /** Test ID for automation */
    testId?: string;
}

const variantClasses: Record<CardVariant, string> = {
    flat: 'bg-[var(--bg-surface)]',
    elevated: 'bg-[var(--bg-elevated)] shadow-md',
    outlined: 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]',
};

const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
    children,
    variant = 'outlined',
    padding = 'md',
    header,
    footer,
    hoverable = false,
    clickable = false,
    onClick,
    className = '',
    testId,
}) => {
    const isInteractive = clickable || onClick;

    const cardClasses = `
        rounded-xl overflow-hidden
        transition-all duration-200
        ${variantClasses[variant]}
        ${hoverable ? 'hover:shadow-lg hover:-translate-y-0.5' : ''}
        ${isInteractive ? 'cursor-pointer active:scale-[0.98]' : ''}
        ${isInteractive ? 'focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] focus:ring-offset-2' : ''}
        ${className}
    `.trim();

    const Element = isInteractive ? 'button' : 'div';

    return (
        <Element
            className={cardClasses}
            onClick={onClick}
            data-testid={testId}
            {...(isInteractive ? { type: 'button' } : {})}
        >
            {/* Header */}
            {header && (
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
                    {header}
                </div>
            )}

            {/* Content */}
            <div className={paddingClasses[padding]}>
                {children}
            </div>

            {/* Footer */}
            {footer && (
                <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
                    {footer}
                </div>
            )}
        </Element>
    );
};

/**
 * Card Header component for structured cards
 */
export const CardHeader: React.FC<{
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    className?: string;
}> = ({ title, subtitle, action, className = '' }) => (
    <div className={`flex items-center justify-between ${className}`}>
        <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h3>
            {subtitle && (
                <p className="text-sm text-[var(--text-muted)] mt-0.5">{subtitle}</p>
            )}
        </div>
        {action && <div>{action}</div>}
    </div>
);

/**
 * Card Body wrapper for consistent spacing
 */
export const CardBody: React.FC<{
    children: React.ReactNode;
    className?: string;
}> = ({ children, className = '' }) => (
    <div className={`text-[var(--text-secondary)] ${className}`}>
        {children}
    </div>
);

export default Card;
