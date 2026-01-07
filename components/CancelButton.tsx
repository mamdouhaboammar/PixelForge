/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * CancelButton Component
 * 
 * A standardized cancel button for aborting long-running AI operations.
 * Uses the v2 Core modules' cancelJob methods.
 * 
 * @module components/CancelButton
 */

import React from 'react';

interface CancelButtonProps {
    /** Job ID to cancel */
    jobId: string;
    /** Tool type for routing to correct Core */
    toolType: 'upscaler' | 'enhancer' | 'generator' | 'mockup' | 'reference' | 'concepts';
    /** Callback when cancellation is triggered */
    onCancel?: () => void;
    /** Additional CSS classes */
    className?: string;
    /** Button size variant */
    size?: 'sm' | 'md';
}

export const CancelButton: React.FC<CancelButtonProps> = ({
    jobId,
    toolType,
    onCancel,
    className = '',
    size = 'sm',
}) => {
    const [isCancelling, setIsCancelling] = React.useState(false);

    const handleCancel = async () => {
        setIsCancelling(true);

        try {
            // Dynamic import to avoid circular dependencies
            const {
                UpscalerCoreV2,
                EnhancerCoreV2,
                GeneratorCoreV2,
                MockupCoreV2,
                ReferenceCoreV2,
                ConceptsCoreV2,
            } = await import('../core/initializeCores');

            let cancelled = false;

            switch (toolType) {
                case 'upscaler':
                    cancelled = UpscalerCoreV2.cancelJob(jobId);
                    break;
                case 'enhancer':
                    cancelled = EnhancerCoreV2.cancelJob(jobId);
                    break;
                case 'generator':
                    cancelled = GeneratorCoreV2.cancelJob(jobId);
                    break;
                case 'mockup':
                    cancelled = MockupCoreV2.cancelJob(jobId);
                    break;
                case 'reference':
                    cancelled = ReferenceCoreV2.cancelJob(jobId);
                    break;
                case 'concepts':
                    // Concepts doesn't have cancelJob, but we can still call callback
                    cancelled = true;
                    break;
            }

            if (cancelled) {
                console.log(`[CancelButton] Cancelled job: ${jobId}`);
                onCancel?.();
            }
        } catch (error) {
            console.error('[CancelButton] Cancel failed:', error);
        } finally {
            setIsCancelling(false);
        }
    };

    const sizeClasses = {
        sm: 'px-3 py-1 text-xs',
        md: 'px-4 py-2 text-sm',
    };

    return (
        <button
            onClick={handleCancel}
            disabled={isCancelling}
            className={`
                ${sizeClasses[size]}
                flex items-center gap-1.5
                bg-red-50 text-red-600 
                border border-red-200
                rounded-lg
                hover:bg-red-100 hover:border-red-300
                transition-colors duration-200
                disabled:opacity-50 disabled:cursor-not-allowed
                focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1
                ${className}
            `}
            aria-label="Cancel operation"
        >
            {isCancelling ? (
                <>
                    <svg className="animate-spin h-3.5 w-3.5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Stopping...</span>
                </>
            ) : (
                <>
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Cancel</span>
                </>
            )}
        </button>
    );
};

export default CancelButton;
