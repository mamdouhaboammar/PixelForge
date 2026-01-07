/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallbackUI from './ErrorFallbackUI';
import { createErrorReport } from './error.reporter';
import { hydrateFromDexie } from './error.store';

interface BoundaryProps {
    children: React.ReactNode;
}

interface FeatureBoundaryProps extends BoundaryProps {
    toolId: string;
    featureName?: string;
}

export const ErrorBoundaryRoot: React.FC<BoundaryProps> = ({ children }) => {
    useEffect(() => {
        void hydrateFromDexie();
    }, []);

    return (
        <ErrorBoundary
            FallbackComponent={(props) => <ErrorFallbackUI {...props} scope="root" />}
            onError={(error, info) => createErrorReport(error, { scope: 'root', componentStack: info.componentStack })}
        >
            {children}
        </ErrorBoundary>
    );
};

export const FeatureErrorBoundary: React.FC<FeatureBoundaryProps> = ({ children, toolId, featureName }) => {
    return (
        <ErrorBoundary
            FallbackComponent={(props) => (
                <ErrorFallbackUI
                    {...props}
                    scope="feature"
                    toolId={toolId}
                    featureName={featureName || toolId}
                />
            )}
            onError={(error, info) => createErrorReport(error, {
                scope: 'feature',
                tool: toolId,
                feature: featureName || toolId,
                componentStack: info.componentStack,
            })}
        >
            {children}
        </ErrorBoundary>
    );
};

export default ErrorBoundaryRoot;
