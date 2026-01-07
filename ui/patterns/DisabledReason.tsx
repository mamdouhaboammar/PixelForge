/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - DisabledReason Pattern
 * 
 * Explains WHY something is disabled.
 * Never leave users guessing.
 */

import React from 'react';
import { Info, Lock, Clock, AlertTriangle, XCircle, CheckCircle } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

export type DisabledReasonType =
    | 'permission'    // User doesn't have permission
    | 'prerequisite'  // Something else needs to happen first
    | 'loading'       // Action in progress
    | 'limit'         // Limit reached
    | 'error'         // Error state preventing action
    | 'complete'      // Already completed
    | 'info';         // General information

export interface DisabledReasonProps {
    /** The reason message */
    reason: string;
    /** Type of reason - determines icon and styling */
    type?: DisabledReasonType;
    /** Optional action to resolve the issue */
    action?: {
        label: string;
        onClick: () => void;
    };
    /** Size variant */
    size?: 'sm' | 'md';
    /** Additional className */
    className?: string;
}

const typeConfig: Record<DisabledReasonType, {
    icon: LucideIcon;
    bgColor: string;
    textColor: string;
    iconColor: string;
}> = {
    permission: {
        icon: Lock,
        bgColor: 'bg-[var(--bg-warning)]',
        textColor: 'text-[var(--text-warning)]',
        iconColor: 'text-[var(--text-warning)]',
    },
    prerequisite: {
        icon: Info,
        bgColor: 'bg-[var(--bg-info)]',
        textColor: 'text-[var(--text-info)]',
        iconColor: 'text-[var(--text-info)]',
    },
    loading: {
        icon: Clock,
        bgColor: 'bg-[var(--bg-muted)]',
        textColor: 'text-[var(--text-muted)]',
        iconColor: 'text-[var(--text-muted)]',
    },
    limit: {
        icon: AlertTriangle,
        bgColor: 'bg-[var(--bg-warning)]',
        textColor: 'text-[var(--text-warning)]',
        iconColor: 'text-[var(--text-warning)]',
    },
    error: {
        icon: XCircle,
        bgColor: 'bg-[var(--bg-error)]',
        textColor: 'text-[var(--text-error)]',
        iconColor: 'text-[var(--text-error)]',
    },
    complete: {
        icon: CheckCircle,
        bgColor: 'bg-[var(--bg-success)]',
        textColor: 'text-[var(--text-success)]',
        iconColor: 'text-[var(--text-success)]',
    },
    info: {
        icon: Info,
        bgColor: 'bg-[var(--bg-muted)]',
        textColor: 'text-[var(--text-muted)]',
        iconColor: 'text-[var(--text-muted)]',
    },
};

const sizeClasses = {
    sm: {
        container: 'px-3 py-2 text-xs',
        icon: 'w-3.5 h-3.5',
        gap: 'gap-2',
    },
    md: {
        container: 'px-4 py-3 text-sm',
        icon: 'w-4 h-4',
        gap: 'gap-2.5',
    },
};

export const DisabledReason: React.FC<DisabledReasonProps> = ({
    reason,
    type = 'info',
    action,
    size = 'sm',
    className = '',
}) => {
    const config = typeConfig[type];
    const Icon = config.icon;
    const sizes = sizeClasses[size];

    return (
        <div
            className={`
                flex items-center ${sizes.gap}
                ${sizes.container}
                ${config.bgColor}
                rounded-lg
                ${className}
            `}
            role="note"
            aria-label={`Disabled: ${reason}`}
        >
            <Icon className={`${sizes.icon} ${config.iconColor} flex-shrink-0`} />
            <span className={config.textColor}>
                {reason}
            </span>
            {action && (
                <button
                    onClick={action.onClick}
                    className={`
                        ml-auto font-medium underline underline-offset-2
                        ${config.textColor}
                        hover:opacity-80 transition-opacity
                    `}
                >
                    {action.label}
                </button>
            )}
        </div>
    );
};

/**
 * Inline disabled reason - for use next to disabled buttons
 */
export const InlineDisabledReason: React.FC<{
    reason: string;
    className?: string;
}> = ({ reason, className = '' }) => (
    <span
        className={`
            text-xs italic text-[var(--text-muted)]
            flex items-center gap-1
            ${className}
        `}
    >
        <Info className="w-3 h-3" />
        {reason}
    </span>
);

/**
 * Tooltip-style disabled reason - wraps a component
 */
export const DisabledTooltip: React.FC<{
    reason: string;
    isDisabled: boolean;
    children: React.ReactNode;
}> = ({ reason, isDisabled, children }) => {
    if (!isDisabled) {
        return <>{children}</>;
    }

    return (
        <div className="group relative">
            {children}
            <div className="
                absolute left-1/2 -translate-x-1/2 bottom-full mb-2
                px-3 py-2 rounded-lg shadow-lg
                bg-[var(--bg-inverse)] text-[var(--text-inverse)]
                text-xs whitespace-nowrap
                opacity-0 group-hover:opacity-100
                transition-opacity duration-200
                pointer-events-none
                z-[999999]
            ">
                {reason}
                <div className="
                    absolute left-1/2 -translate-x-1/2 top-full
                    border-4 border-transparent border-t-[var(--bg-inverse)]
                " />
            </div>
        </div>
    );
};

export default DisabledReason;