/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Empty State Pattern
 * 
 * Used when there's no content to display.
 * MUST guide user to next action.
 */

import React from 'react';
import { LucideIcon, Inbox, Search, ImageIcon, FolderOpen, Upload } from 'lucide-react';
import { Button, ButtonProps } from '../components/Button';

export interface EmptyStateProps {
    /** Icon to display */
    icon?: LucideIcon;
    /** Main heading */
    title: string;
    /** Description text */
    description?: string;
    /** Primary action button */
    action?: {
        label: string;
        onClick: () => void;
        variant?: ButtonProps['variant'];
        icon?: React.ReactNode;
    };
    /** Secondary action (typically a link) */
    secondaryAction?: {
        label: string;
        onClick: () => void;
    };
    /** Size variant */
    size?: 'sm' | 'md' | 'lg';
    /** Additional className */
    className?: string;
}

const sizeConfig = {
    sm: {
        iconSize: 'w-10 h-10',
        iconWrapper: 'w-16 h-16',
        title: 'text-base',
        description: 'text-sm',
        gap: 'gap-3',
    },
    md: {
        iconSize: 'w-12 h-12',
        iconWrapper: 'w-20 h-20',
        title: 'text-lg',
        description: 'text-base',
        gap: 'gap-4',
    },
    lg: {
        iconSize: 'w-16 h-16',
        iconWrapper: 'w-24 h-24',
        title: 'text-xl',
        description: 'text-base',
        gap: 'gap-5',
    },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
    icon: Icon = Inbox,
    title,
    description,
    action,
    secondaryAction,
    size = 'md',
    className = '',
}) => {
    const config = sizeConfig[size];

    return (
        <div
            className={`
                flex flex-col items-center justify-center text-center
                py-12 px-6
                ${config.gap}
                ${className}
            `}
            role="status"
            aria-label={title}
        >
            {/* Icon */}
            <div className={`
                ${config.iconWrapper} 
                rounded-full 
                bg-[var(--bg-muted)] 
                flex items-center justify-center
            `}>
                <Icon className={`${config.iconSize} text-[var(--text-muted)]`} />
            </div>

            {/* Text */}
            <div className="space-y-2 max-w-sm">
                <h3 className={`font-semibold text-[var(--text-primary)] ${config.title}`}>
                    {title}
                </h3>
                {description && (
                    <p className={`text-[var(--text-muted)] ${config.description}`}>
                        {description}
                    </p>
                )}
            </div>

            {/* Actions */}
            {(action || secondaryAction) && (
                <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
                    {action && (
                        <Button
                            variant={action.variant || 'primary'}
                            onClick={action.onClick}
                            leftIcon={action.icon}
                        >
                            {action.label}
                        </Button>
                    )}
                    {secondaryAction && (
                        <button
                            onClick={secondaryAction.onClick}
                            className="text-sm text-[var(--text-link)] hover:text-[var(--text-link-hover)] underline-offset-4 hover:underline transition-colors"
                        >
                            {secondaryAction.label}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

// ============================================
// Preset Empty States
// ============================================

export const NoResultsEmpty: React.FC<{
    searchTerm?: string;
    onClear?: () => void;
}> = ({ searchTerm, onClear }) => (
    <EmptyState
        icon={Search}
        title="No results found"
        description={searchTerm
            ? `No matches for "${searchTerm}". Try adjusting your search.`
            : 'Try adjusting your search or filters.'
        }
        action={onClear ? {
            label: 'Clear search',
            onClick: onClear,
            variant: 'secondary',
        } : undefined}
    />
);

export const NoImagesEmpty: React.FC<{
    onUpload?: () => void;
}> = ({ onUpload }) => (
    <EmptyState
        icon={ImageIcon}
        title="No images yet"
        description="Upload an image to get started with your creative project."
        action={onUpload ? {
            label: 'Upload Image',
            onClick: onUpload,
            icon: <Upload className="w-4 h-4" />,
        } : undefined}
    />
);

export const NoProjectsEmpty: React.FC<{
    onCreate?: () => void;
}> = ({ onCreate }) => (
    <EmptyState
        icon={FolderOpen}
        title="No projects yet"
        description="Create your first project to start organizing your work."
        action={onCreate ? {
            label: 'Create Project',
            onClick: onCreate,
        } : undefined}
    />
);

export default EmptyState;
