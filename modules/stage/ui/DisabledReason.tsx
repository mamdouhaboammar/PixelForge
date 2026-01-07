/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Disabled Reason Component
 * Shows why an action is disabled with tooltip
 */

import React from 'react';
import {
    useFloating,
    offset,
    flip,
    shift,
    useHover,
    useInteractions,
    FloatingPortal
} from '@floating-ui/react';
import { AlertCircle, Info } from 'lucide-react';
import './DisabledReason.css';

interface DisabledReasonProps {
    reason: string | null;
    children: React.ReactNode;
    className?: string;
    iconType?: 'alert' | 'info';
}

export const DisabledReason: React.FC<DisabledReasonProps> = ({
    reason,
    children,
    className = '',
    iconType = 'info'
}) => {
    const [isOpen, setIsOpen] = React.useState(false);

    const { refs, floatingStyles, context } = useFloating({
        open: isOpen,
        onOpenChange: setIsOpen,
        middleware: [offset(8), flip(), shift({ padding: 8 })]
    });

    const hover = useHover(context, { delay: { open: 200, close: 0 } });
    const { getReferenceProps, getFloatingProps } = useInteractions([hover]);

    // If no reason (action is enabled), just render children
    if (!reason) {
        return <>{children}</>;
    }

    const Icon = iconType === 'alert' ? AlertCircle : Info;

    return (
        <>
            <div
                ref={refs.setReference}
                {...getReferenceProps()}
                className={`disabled-wrapper ${className}`}
            >
                {children}
                <div className="disabled-indicator">
                    <Icon className="disabled-icon" />
                </div>
            </div>

            {isOpen && (
                <FloatingPortal>
                    <div
                        ref={refs.setFloating}
                        style={floatingStyles}
                        {...getFloatingProps()}
                        className="disabled-tooltip"
                    >
                        <div className="tooltip-content">
                            <Icon className="tooltip-icon" />
                            <span>{reason}</span>
                        </div>
                    </div>
                </FloatingPortal>
            )}
        </>
    );
};

// Simplified version for buttons
interface DisabledButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    disabledReason?: string | null;
}

export const DisabledButton: React.FC<DisabledButtonProps> = ({
    disabledReason,
    disabled,
    children,
    ...props
}) => {
    const isDisabled = disabled || !!disabledReason;

    if (disabledReason) {
        return (
            <DisabledReason reason={disabledReason}>
                <button {...props} disabled aria-disabled="true">
                    {children}
                </button>
            </DisabledReason>
        );
    }

    return (
        <button {...props} disabled={isDisabled}>
            {children}
        </button>
    );
};

export default DisabledReason;
