/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { eventBus } from '../EventBus';
import { DEFAULT_REPRO_HINTS, SEVERITY } from './error.constants';
import { collectErrorContext } from './error.context.collector';
import { redactSensitiveData } from './error.redactor';
import { addErrorReport } from './error.store';
import { inferLikelyComponents } from './error.stack.parser';
import { normalizeError } from './error.normalizer';
import { ErrorReport, ErrorReportSchema, NormalizedError, Severity } from './error.types';

interface BuildReportOptions {
    scope?: 'root' | 'feature';
    feature?: string;
    tool?: string;
    context?: Record<string, unknown>;
    componentStack?: string;
}

function classifySeverity(error: NormalizedError, scope: BuildReportOptions['scope']): Severity {
    const message = `${error.name} ${error.message}`.toLowerCase();
    if (scope === 'root') return SEVERITY.P0;
    if (message.includes('memory') || message.includes('timeout')) return SEVERITY.P0;
    if (message.includes('network') || message.includes('fetch')) return SEVERITY.P2;
    return SEVERITY.P1;
}

function buildReproHints(route: string, lastAction?: string, hasComponentGuess?: boolean): string[] {
    const hints = [...DEFAULT_REPRO_HINTS];
    hints.unshift(`Route at failure: ${route}`);
    if (lastAction) {
        hints.push(`Last captured event: ${lastAction}`);
    }
    if (!hasComponentGuess) {
        hints.push('Stack did not point to app code. Ask for repro steps and suspected component.');
    }
    return hints;
}

function emitErrorEvent(report: ErrorReport): void {
    try {
        eventBus.emit({
            type: 'APP:ERROR_REPORTED',
            source: 'ErrorReporter',
            payload: {
                id: report.id,
                severity: report.severity,
                message: report.error.message,
                route: report.route,
                tool: report.tool,
            },
            meta: { priority: 'high' },
        });
    } catch (err) {
        console.warn('[ErrorReporter] Failed to emit error event', err);
    }
}

export function createErrorReport(error: unknown, options?: BuildReportOptions): ErrorReport {
    const normalized = normalizeError(error);
    const context = collectErrorContext({
        tool: options?.tool,
        feature: options?.feature,
        context: options?.context,
    });
    const likelyComponents = inferLikelyComponents(normalized.frames);
    const reproHints = buildReproHints(context.route, context.lastAction, likelyComponents[0]?.name !== 'unknown');
    const severity = classifySeverity(normalized, options?.scope);

    const baseReport: ErrorReport = {
        id: (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
            ? crypto.randomUUID()
            : `err-${Date.now()}`,
        timestamp: new Date().toISOString(),
        route: context.route,
        tool: context.tool,
        feature: context.feature,
        error: {
            name: normalized.name,
            message: normalized.message,
        },
        stack: {
            raw: normalized.stack,
            parsed: normalized.frames,
            componentStack: options?.componentStack,
        },
        likelyComponents,
        lastEvents: context.lastEvents,
        appVersion: context.appVersion,
        build: context.build,
        browser: context.browser,
        reproHints,
        severity,
        redactedKeysCount: context.redactions,
        context: context.context,
    };

    const { data: sanitizedReport, redactedKeysCount } = redactSensitiveData(baseReport);
    const totalRedactions = context.redactions + redactedKeysCount;
    const parsed = ErrorReportSchema.safeParse({
        ...sanitizedReport,
        redactedKeysCount: totalRedactions,
    });

    const report = parsed.success
        ? parsed.data
        : { ...baseReport, redactedKeysCount: totalRedactions };

    addErrorReport(report);
    emitErrorEvent(report);

    return report;
}
