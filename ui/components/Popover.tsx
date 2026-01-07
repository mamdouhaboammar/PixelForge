/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useRef } from 'react';
import {
    useFloating,
    autoUpdate,
    offset,
    flip,
    shift,
    useDismiss,
    useRole,
    useClick,
    useInteractions,
    FloatingPortal,
    Placement,
    useId,
    arrow
} from '@floating-ui/react';
import { motion, AnimatePresence } from 'framer-motion';

export interface PopoverProps {
    /** The trigger element */
    children: React.ReactNode;
    /** The content to show in the popover */
    content: React.ReactNode;
    /** Preferred placement */
    placement?: Placement;
    /** Default open state */
    defaultOpen?: boolean;
    /** Controlled open state */
    open?: boolean;
    /** Change handler for controlled state */
    onOpenChange?: (open: boolean) => void;
    /** Additional classes for the content wrapper */
    contentClassName?: string;
    /** Show an arrow pointing to the trigger */
    showArrow?: boolean;
}

export const Popover: React.FC<PopoverProps> = ({
    children,
    content,
    placement = 'top',
    defaultOpen = false,
    open: controlledOpen,
    onOpenChange: setControlledOpen,
    contentClassName = '',
    showArrow = true
}) => {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const arrowRef = useRef(null);

    const isOpen = controlledOpen ?? uncontrolledOpen;
    const setIsOpen = setControlledOpen ?? setUncontrolledOpen;

    const { refs, floatingStyles, context, middlewareData } = useFloating({
        open: isOpen,
        onOpenChange: setIsOpen,
        placement,
        strategy: 'fixed', // Force fixed positioning to escape overflow containers
        whileElementsMounted: autoUpdate,
        middleware: [
            offset(12),
            flip({
                fallbackAxisSideDirection: 'start',
            }),
            shift({ padding: 12 }),
            arrow({ element: arrowRef }),
        ],
    });

    const click = useClick(context);
    const dismiss = useDismiss(context);
    const role = useRole(context);

    const { getReferenceProps, getFloatingProps } = useInteractions([
        click,
        dismiss,
        role,
    ]);

    const headingId = useId();

    return (
        <>
            {/* Trigger Wrapper - inline-flex ensures it wraps the button tightly */}
            <div
                ref={refs.setReference}
                {...getReferenceProps()}
                className="inline-flex" 
            >
                {children}
            </div>

            {/* Portal puts content at the end of body */}
            <FloatingPortal>
                <AnimatePresence>
                    {isOpen && (
                        <div
                            ref={refs.setFloating}
                            style={{
                                ...floatingStyles,
                                // Ultra-high z-index to guarantee it sits on top of everything (modals, overlays, sticky headers)
                                zIndex: 99999, 
                            }}
                            {...getFloatingProps()}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 4 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 4 }}
                                transition={{ duration: 0.15, ease: "easeOut" }}
                                aria-labelledby={headingId}
                                className={`bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 outline-none p-4 min-w-[280px] relative ${contentClassName}`}
                            >
                                {content}
                                
                                {showArrow && (
                                    <div
                                        ref={arrowRef}
                                        className="absolute bg-white dark:bg-slate-900 w-3 h-3 rotate-45 border border-slate-200 dark:border-slate-700"
                                        style={{
                                            left: middlewareData.arrow?.x != null ? `${middlewareData.arrow.x}px` : '',
                                            top: middlewareData.arrow?.y != null ? `${middlewareData.arrow.y}px` : '',
                                            [context.placement.startsWith('top') ? 'bottom' : 'top']: '-5px',
                                            [context.placement.startsWith('top') ? 'borderTop' : 'borderBottom']: 'none',
                                            [context.placement.startsWith('top') ? 'borderLeft' : 'borderRight']: 'none',
                                            zIndex: -1 // Behind the popover background
                                        }}
                                    />
                                )}
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </FloatingPortal>
        </>
    );
};

export default Popover;
