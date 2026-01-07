/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect } from 'react';
import type { FallbackProps } from 'react-error-boundary';
import ErrorPanel from '../../ui/components/ErrorPanel';
import { useErrorBoundaryActions, useLatestErrorReport } from './error.hooks';

interface ErrorFallbackUIProps {
    error: Error;
    resetErrorBoundary: () => void;
    scope?: 'root' | 'feature';
    toolId?: string;
    featureName?: string;
}

export const ErrorFallbackUI: React.FC<ErrorFallbackUIProps> = ({
    error,
    resetErrorBoundary,
    scope,
    toolId,
    featureName,
}) => {
    const report = useLatestErrorReport();
    const { retry, resetTool, reload, goHome } = useErrorBoundaryActions(resetErrorBoundary, toolId);

    useEffect(() => {
        const handler = (evt: KeyboardEvent) => {
            if (evt.key === 'Escape') {
                evt.preventDefault();
                retry();
            }
            if (evt.key === 'Enter') {
                evt.preventDefault();
                retry();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [retry]);

    return (
        <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]">
            <div className="w-full max-w-6xl space-y-3">
                <ErrorPanel
                    report={report}
                    onRetry={retry}
                    onResetTool={scope === 'feature' ? resetTool : undefined}
                    onReload={reload}
                    onGoHome={goHome}
                />
                <p className="text-center text-xs text-gray-300">
                    Error scope: {scope || 'unknown'} • {featureName || toolId || 'no feature detected'} • Fallback captured: {error.message}
                </p>
            </div>
        </div>
    );
};

export default ErrorFallbackUI;