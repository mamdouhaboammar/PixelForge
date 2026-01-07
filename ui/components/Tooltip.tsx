/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Tooltip Component
 * 
 * Professional tooltip using @floating-ui/react for proper positioning.
 * Features: flip, shift, offset, arrow, portal.
 * Tooltips never render off-screen.
 */

import React, { useState, useRef, cloneElement, ReactElement } from 'react';
import {
    useFloating,
    autoUpdate,
    offset,
    flip,
    shift,
    useHover,
    useFocus,
    useDismiss,
    useRole,
    useInteractions,
    FloatingPortal,
    arrow,
    Placement
} from '@floating-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle } from 'lucide-react';

// ============================================
// Main Tooltip Component
// ============================================

export interface TooltipProps {
    /** Tooltip content */
    content: React.ReactNode;
    /** Trigger element (must accept ref) */
    children: ReactElement;
    /** Placement preference */
    placement?: Placement;
    /** Delay before showing (ms) */
    delay?: number;
    /** Disable tooltip */
    disabled?: boolean;
    /** Additional class for tooltip */
    className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
    content,
    children,
    placement = 'top',
    delay = 200,
    disabled = false,
    className = ''
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const arrowRef = useRef<HTMLDivElement>(null);

    const { refs, floatingStyles, context, middlewareData } = useFloating({
        open: isOpen,
        onOpenChange: setIsOpen,
        placement,
        whileElementsMounted: autoUpdate,
        middleware: [
            offset(8),
            flip({
                fallbackAxisSideDirection: 'start'
            }),
            shift({ padding: 8 }),
            arrow({ element: arrowRef })
        ]
    });

    const hover = useHover(context, {
        move: false,
        delay: { open: delay, close: 0 }
    });
    const focus = useFocus(context);
    const dismiss = useDismiss(context);
    const role = useRole(context, { role: 'tooltip' });

    const { getReferenceProps, getFloatingProps } = useInteractions([
        hover,
        focus,
        dismiss,
        role
    ]);

    if (disabled) {
        return children;
    }

    // Calculate arrow position
    const staticSide = {
        top: 'bottom',
        right: 'left',
        bottom: 'top',
        left: 'right'
    }[context.placement?.split('-')[0] || 'top'] as string;

    const arrowX = middlewareData.arrow?.x;
    const arrowY = middlewareData.arrow?.y;

    return (
        <>
            {cloneElement(children, {
                ref: refs.setReference,
                ...getReferenceProps()
            })}
            <AnimatePresence>
                {isOpen && (
                    <FloatingPortal>
                        <motion.div
                            ref={refs.setFloating}
                            style={floatingStyles}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className={`
                                bg-gray-900 text-white
                                px-3 py-2 rounded-lg
                                text-xs font-medium
                                max-w-[250px]
                                shadow-lg
                                z-[var(--z-tooltip)]
                                leading-relaxed
                                ${className}
                            `}
                            {...getFloatingProps()}
                        >
                            {content}
                            <div
                                ref={arrowRef}
                                className="absolute w-2 h-2 bg-gray-900 rotate-45"
                                style={{
                                    left: arrowX != null ? `${arrowX}px` : '',
                                    top: arrowY != null ? `${arrowY}px` : '',
                                    [staticSide]: '-4px'
                                }}
                            />
                        </motion.div>
                    </FloatingPortal>
                )}
            </AnimatePresence>
        </>
    );
};

Tooltip.displayName = 'Tooltip';

// ============================================
// InfoTooltip - Help icon with tooltip
// ============================================

export interface InfoTooltipProps {
    /** Tooltip text */
    text: string;
    /** Arabic text (used when language is 'ar') */
    textAr?: string;
    /** Current language */
    language?: 'en' | 'ar';
    /** Placement preference */
    placement?: Placement;
    /** Icon size */
    size?: number;
    /** Additional className */
    className?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
    text,
    textAr,
    language = 'en',
    placement = 'top',
    size = 14,
    className = ''
}) => {
    const displayText = language === 'ar' && textAr ? textAr : text;

    return (
        <Tooltip content={displayText} placement={placement}>
            <button
                type="button"
                className={`
                    inline-flex items-center justify-center
                    text-[var(--text-muted)] hover:text-[var(--text-link)]
                    transition-colors cursor-help
                    focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] rounded
                    ${className}
                `}
                aria-label="More info"
            >
                <HelpCircle size={size} />
            </button>
        </Tooltip>
    );
};

InfoTooltip.displayName = 'InfoTooltip';

export default Tooltip;
