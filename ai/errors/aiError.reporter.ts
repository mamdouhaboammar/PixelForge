
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { EventStore } from '../../core/EventStore';
import { summarizeInput, summarizeResponse, redactRawError, redactRequest } from './aiError.redactor';
import type { AiErrorContext, AiErrorDetails, AiErrorReport, AiRequestSummary } from './aiError.types';
import { addAiErrorReport } from './aiError.store';

function getEnvironmentInfo() {
    if (typeof navigator === 'undefined') {
        /* Fix: Cast import.meta.env to any to fix missing VITE_APP_VERSION error */
        return { appVersion: (import.meta as any).env?.VITE_APP_VERSION, browser: {} };
    }
    const viewport = `${window.innerWidth}x${window.innerHeight}`;
    return {
        /* Fix: Cast import.meta.env to any to fix missing VITE_APP_VERSION error */
        appVersion: (import.meta as any).env?.VITE_APP_VERSION,
        browser: {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            viewport,
        },
    };
}

export async function buildAiErrorReport(details: AiErrorDetails, ctx: AiErrorContext): Promise<AiErrorReport> {
    const requestSummary: AiRequestSummary = {
        model: ctx.spec.model,
        promptId: ctx.spec.promptId,
        promptVersion: ctx.promptVersion,
        schemaId: ctx.expected.schemaId,
        input: summarizeInput(ctx.input),
    };

    const lastEvents = ctx.lastEvents ?? (await EventStore.getRecent(50));

    return {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        toolId: ctx.spec.toolId,
        feature: ctx.spec.feature,
        operation: ctx.spec.operation,
        model: ctx.spec.model,
        promptId: ctx.spec.promptId,
        promptVersion: ctx.promptVersion,
        schemaId: ctx.expected.schemaId,
        request: redactRequest(requestSummary),
        response: summarizeResponse(ctx.responseBody),
        taxonomy: { category: details.category, code: details.code },
        severity: details.severity,
        userMessage: details.message,
        developerMessage: details.developerMessage,
        recommendedAction: details.recommendedAction,
        correlationId: ctx.correlationId,
        jobId: ctx.jobId,
        lastEvents,
        environment: getEnvironmentInfo(),
        reproHints: [
            'Reproduce with the same promptId and feature using a smaller input image.',
            'Replay last 20 events via EventDevPanel.',
            'Verify schemaId mapping and router model choice.',
        ],
        rawErrorRedacted: redactRawError(details.rawError),
        devDetails: {
            durationMs: ctx.durationMs,
            retryCount: ctx.retryCount,
            responseStatus: ctx.responseStatus,
        },
    };
}

export async function reportAiError(details: AiErrorDetails, ctx: AiErrorContext): Promise<AiErrorReport> {
    const report = await buildAiErrorReport(details, ctx);
    addAiErrorReport(report);
    return report;
}
