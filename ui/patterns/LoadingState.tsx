/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Loading State Pattern
 * 
 * Consistent loading indicators across the app.
 */

import React from 'react';
import { Loader2 } from 'lucide-react';

export interface LoadingStateProps {
    /** Loading message */
    message?: string;
    /** Size variant */
    size?: 'sm' | 'md' | 'lg';
    /** Overlay mode - covers parent container */
    overlay?: boolean;
    /** Additional className */
    className?: string;
}

const sizeConfig = {
    sm: {
        spinner: 'w-5 h-5',
        text: 'text-sm',
        gap: 'gap-2',
    },
    md: {
        spinner: 'w-8 h-8',
        text: 'text-base',
        gap: 'gap-3',
    },
    lg: {
        spinner: 'w-12 h-12',
        text: 'text-lg',
        gap: 'gap-4',
    },
};

export const LoadingState: React.FC<LoadingStateProps> = ({
    message = 'Loading...',
    size = 'md',
    overlay = false,
    className = '',
}) => {
    const config = sizeConfig[size];

    const content = (
        <div
            className={`
                flex flex-col items-center justify-center
                ${config.gap}
                ${overlay ? 'py-8' : 'py-12'}
                ${className}
            `}
            role="status"
            aria-label={message}
        >
            <Loader2
                className={`${config.spinner} text-[var(--interactive-primary)] animate-spin`}
            />
            <span className={`${config.text} text-[var(--text-muted)]`}>
                {message}
            </span>
        </div>
    );

    if (overlay) {
        return (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-surface)]/80 backdrop-blur-sm z-10">
                {content}
            </div>
        );
    }

    return content;
};

/**
 * Skeleton loader - for content placeholders
 */
export const Skeleton: React.FC<{
    width?: string;
    height?: string;
    className?: string;
    rounded?: 'sm' | 'md' | 'lg' | 'full';
}> = ({
    width = '100%',
    height = '1rem',
    className = '',
    rounded = 'md',
}) => {
        const roundedClasses = {
            sm: 'rounded-sm',
            md: 'rounded-md',
            lg: 'rounded-lg',
            full: 'rounded-full',
        };

        return (
            <div
                className={`
                bg-[var(--bg-muted)] animate-pulse
                ${roundedClasses[rounded]}
                ${className}
            `}
                style={{ width, height }}
                aria-hidden="true"
            />
        );
    };

/**
 * Skeleton Text - multiple lines
 */
export const SkeletonText: React.FC<{
    lines?: number;
    className?: string;
}> = ({ lines = 3, className = '' }) => (
    <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
            <Skeleton
                key={i}
                width={i === lines - 1 ? '60%' : '100%'}
                height="0.875rem"
            />
        ))}
    </div>
);

/**
 * Card Skeleton - for loading cards
 */
export const CardSkeleton: React.FC<{
    className?: string;
}> = ({ className = '' }) => (
    <div className={`
        bg-[var(--bg-surface)] border border-[var(--border-subtle)]
        rounded-xl p-4 space-y-4
        ${className}
    `}>
        <div className="flex items-center gap-3">
            <Skeleton width="40px" height="40px" rounded="full" />
            <div className="flex-1 space-y-2">
                <Skeleton height="0.875rem" width="40%" />
                <Skeleton height="0.75rem" width="60%" />
            </div>
        </div>
        <SkeletonText lines={2} />
    </div>
);

/**
 * Inline Loading - for buttons/small areas
 */
export const InlineLoading: React.FC<{
    size?: 'sm' | 'md';
    className?: string;
}> = ({ size = 'sm', className = '' }) => (
    <Loader2
        className={`
            ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}
            text-current animate-spin
            ${className}
        `}
    />
);

export default LoadingState;
