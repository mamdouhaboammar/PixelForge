/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { buildAIPrompt, buildHumanReadableReport, buildJsonReport } from './error.export';
import { createErrorReport } from './error.reporter';
import { getLatestReport, subscribe } from './error.store';
import { ErrorReport } from './error.types';

export function useLatestErrorReport(): ErrorReport | null {
    const [report, setReport] = useState<ErrorReport | null>(getLatestReport());

    useEffect(() => {
        return subscribe((reports) => setReport(reports[0] || null));
    }, []);

    return report;
}

export function useErrorReporter() {
    return useCallback(createErrorReport, []);
}

export function useClipboardPayloads(report: ErrorReport | null, componentCode?: string) {
    return useMemo(() => {
        if (!report) return null;
        return {
            human: buildHumanReadableReport(report),
            json: buildJsonReport(report),
            ai: buildAIPrompt(report, componentCode),
        };
    }, [report, componentCode]);
}

export function useCopyHandler(payload?: string) {
    return useCallback(async () => {
        if (!payload) return;
        try {
            await navigator.clipboard.writeText(payload);
        } catch (error) {
            console.warn('[ErrorCopy] Failed to copy', error);
        }
    }, [payload]);
}

export function useErrorBoundaryActions(resetErrorBoundary: () => void, toolId?: string) {
    const retry = useCallback(() => resetErrorBoundary(), [resetErrorBoundary]);
    const resetTool = useCallback(() => {
        // Drop any persisted tool state hinting from localStorage
        if (toolId) {
            localStorage.removeItem(`pf-tool-${toolId}-state`);
        }
        resetErrorBoundary();
    }, [resetErrorBoundary, toolId]);
    const reload = useCallback(() => window.location.reload(), []);
    const goHome = useCallback(() => {
        window.location.hash = '/';
        resetErrorBoundary();
    }, [resetErrorBoundary]);

    return { retry, resetTool, reload, goHome };
}
