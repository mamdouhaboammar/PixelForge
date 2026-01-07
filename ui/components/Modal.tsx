/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Modal Component
 * 
 * Accessible modal dialog with focus trap, ESC to close,
 * and proper ARIA attributes.
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface ModalProps {
    /** Whether the modal is open */
    isOpen: boolean;
    /** Called when modal should close */
    onClose: () => void;
    /** Modal title */
    title: string;
    /** Modal description (for accessibility) */
    description?: string;
    /** Modal content */
    children: React.ReactNode;
    /** Footer content (typically buttons) */
    footer?: React.ReactNode;
    /** Size variant */
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    /** Prevent closing when clicking backdrop */
    preventBackdropClose?: boolean;
    /** Prevent closing with ESC key */
    preventEscClose?: boolean;
    /** Show close button */
    showCloseButton?: boolean;
    /** Additional className for the dialog */
    className?: string;
}

const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    description,
    children,
    footer,
    size = 'md',
    preventBackdropClose = false,
    preventEscClose = false,
    showCloseButton = true,
    className = '',
}) => {
    const dialogRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<Element | null>(null);

    // Focus trap elements
    const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

    // Handle ESC key
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === 'Escape' && !preventEscClose) {
            onClose();
        }

        // Focus trap
        if (event.key === 'Tab' && dialogRef.current) {
            const focusableElements = dialogRef.current.querySelectorAll(focusableSelector);
            const firstElement = focusableElements[0] as HTMLElement;
            const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

            if (event.shiftKey) {
                if (document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement?.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    event.preventDefault();
                    firstElement?.focus();
                }
            }
        }
    }, [onClose, preventEscClose]);

    // Handle backdrop click
    const handleBackdropClick = (event: React.MouseEvent) => {
        if (event.target === event.currentTarget && !preventBackdropClose) {
            onClose();
        }
    };

    // Focus management
    useEffect(() => {
        if (isOpen) {
            // Store previously focused element
            previousActiveElement.current = document.activeElement;

            // Focus first focusable element
            const focusableElements = dialogRef.current?.querySelectorAll(focusableSelector);
            const firstElement = focusableElements?.[0] as HTMLElement;
            firstElement?.focus();

            // Add event listener
            document.addEventListener('keydown', handleKeyDown);

            // Prevent body scroll
            document.body.style.overflow = 'hidden';

            return () => {
                document.removeEventListener('keydown', handleKeyDown);
                document.body.style.overflow = '';

                // Restore focus
                (previousActiveElement.current as HTMLElement)?.focus();
            };
        }
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    const modalContent = (
        <div
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby={description ? 'modal-description' : undefined}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-[var(--bg-inverse)]/50 backdrop-blur-sm transition-opacity duration-200"
                onClick={handleBackdropClick}
                aria-hidden="true"
            />

            {/* Dialog */}
            <div
                ref={dialogRef}
                className={`
                    relative w-full ${sizeClasses[size]}
                    bg-[var(--bg-elevated)] rounded-2xl shadow-xl
                    transform transition-all duration-200
                    animate-in fade-in-0 zoom-in-95
                    ${className}
                `}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
                    <div>
                        <h2
                            id="modal-title"
                            className="text-lg font-semibold text-[var(--text-primary)]"
                        >
                            {title}
                        </h2>
                        {description && (
                            <p
                                id="modal-description"
                                className="text-sm text-[var(--text-muted)] mt-1"
                            >
                                {description}
                            </p>
                        )}
                    </div>
                    {showCloseButton && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            aria-label="Close modal"
                        >
                            <X className="w-5 h-5" />
                        </Button>
                    )}
                </div>

                {/* Content */}
                <div className="px-6 py-4 max-h-[60vh] overflow-y-auto text-[var(--text-secondary)]">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] rounded-b-2xl flex items-center justify-end gap-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );

    // Render in portal
    return createPortal(modalContent, document.body);
};

/**
 * Confirm Modal - Common pattern for confirmation dialogs
 */
export const ConfirmModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'primary' | 'destructive';
    isLoading?: boolean;
}> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'primary',
    isLoading = false,
}) => (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            size="sm"
            footer={
                <>
                    <Button variant="ghost" onClick={onClose} disabled={isLoading}>
                        {cancelText}
                    </Button>
                    <Button
                        variant={variant}
                        onClick={onConfirm}
                        isLoading={isLoading}
                    >
                        {confirmText}
                    </Button>
                </>
            }
        >
            <p className="text-[var(--text-secondary)]">{message}</p>
        </Modal>
    );

export default Modal;
