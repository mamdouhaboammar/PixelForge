/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Badge Component
 * 
 * Semantic status badges with correct contrast.
 */

import React from 'react';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
    /** Content of the badge */
    children: React.ReactNode;
    /** Visual variant - determines colors */
    variant?: BadgeVariant;
    /** Size variant */
    size?: BadgeSize;
    /** Optional icon */
    icon?: React.ReactNode;
    /** Make it rounded-full like a pill */
    pill?: boolean;
    /** Additional className */
    className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
    default: 'bg-[var(--bg-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    primary: 'bg-[var(--bg-primary-active)] text-[var(--interactive-primary)] border-[var(--interactive-primary)]/20',
    success: 'bg-[var(--bg-success)] text-[var(--text-success)] border-[var(--border-success)]/30',
    warning: 'bg-[var(--bg-warning)] text-[var(--text-warning)] border-[var(--border-warning)]/30',
    error: 'bg-[var(--bg-error)] text-[var(--text-error)] border-[var(--border-error)]/30',
    info: 'bg-[var(--bg-info)] text-[var(--text-info)] border-[var(--border-focus)]/30',
};

const sizeClasses: Record<BadgeSize, string> = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
};

export const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'default',
    size = 'md',
    icon,
    pill = false,
    className = '',
}) => {
    const baseClasses = `
        inline-flex items-center gap-1.5
        font-medium border
        transition-colors duration-200
        ${pill ? 'rounded-full' : 'rounded-md'}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
    `.trim();

    return (
        <span className={baseClasses}>
            {icon && <span className="flex-shrink-0">{icon}</span>}
            {children}
        </span>
    );
};

// Convenient status badge shortcuts
export const StatusBadge: React.FC<{
    status: 'idle' | 'pending' | 'processing' | 'success' | 'error';
    label?: string;
}> = ({ status, label }) => {
    const statusConfig = {
        idle: { variant: 'default' as const, text: 'Idle' },
        pending: { variant: 'warning' as const, text: 'Pending' },
        processing: { variant: 'info' as const, text: 'Processing' },
        success: { variant: 'success' as const, text: 'Success' },
        error: { variant: 'error' as const, text: 'Error' },
    };

    const config = statusConfig[status];

    return (
        <Badge variant={config.variant} size="sm" pill>
            <span className={`w-1.5 h-1.5 rounded-full ${status === 'processing' ? 'animate-pulse' : ''
                } bg-current`} />
            {label || config.text}
        </Badge>
    );
};

export default Badge;
