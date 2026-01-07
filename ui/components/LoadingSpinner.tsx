import React from 'react';

/**
 * Standard loading spinner for Suspense fallbacks and async states
 */
export const LoadingSpinner: React.FC<{
    className?: string;
    size?: 'sm' | 'md' | 'lg';
    label?: string;
}> = ({ className = '', size = 'md', label }) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12'
    };

    return (
        <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
            <div
                className={`${sizeClasses[size]} border-2 border-indigo-600 border-t-transparent rounded-full animate-spin`}
                role="status"
                aria-label="Loading"
            />
            {label && (
                <span className="text-sm text-slate-500 font-medium animate-pulse">
                    {label}
                </span>
            )}
        </div>
    );
};
