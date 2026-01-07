/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { buildAIDebugPrompt } from './error.aiPrompt.builder';
import { ErrorReport } from './error.types';

function formatStack(report: ErrorReport): string {
    if (report.stack.raw) return report.stack.raw;
    if (report.stack.parsed.length === 0) return 'Stack unavailable';
    return report.stack.parsed.map(frame => frame.raw || `${frame.method || 'fn'} (${frame.file || 'unknown'})`).join('\n');
}

function formatEvents(report: ErrorReport, limit = 12): string {
    if (!report.lastEvents.length) return 'No events captured';
    return report.lastEvents.slice(-limit).map(e => {
        const ts = e.ts ? new Date(e.ts).toISOString() : 'n/a';
        return `- [${ts}] ${e.type}${e.channel ? ` (${e.channel})` : ''}${e.payload ? ` :: ${JSON.stringify(e.payload).slice(0, 160)}` : ''}`;
    }).join('\n');
}

export function buildHumanReadableReport(report: ErrorReport): string {
    return [
        `Error ${report.error.name}: ${report.error.message}`,
        `Route: ${report.route}`,
        `Tool/Feature: ${report.tool || report.feature || 'unknown'}`,
        `Severity: ${report.severity}`,
        '',
        'Stack:',
        formatStack(report),
        '',
        'Likely components:',
        report.likelyComponents.map(c => `- ${c.name}${c.path ? ` (${c.path})` : ''} [${Math.round(c.confidence * 100)}%]`).join('\n') || '- unknown',
        '',
        'Recent events:',
        formatEvents(report),
        '',
        `Redacted keys: ${report.redactedKeysCount}`,
    ].join('\n');
}

export function buildJsonReport(report: ErrorReport): string {
    return JSON.stringify(report, null, 2);
}

export function buildAIPrompt(report: ErrorReport, componentCode?: string): string {
    return buildAIDebugPrompt(report, componentCode);
}
