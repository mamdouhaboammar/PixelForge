/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { AiErrorReport } from './aiError.types';

function formatEvents(report: AiErrorReport): string {
    if (!report.lastEvents.length) return 'No recent events captured.';
    return report.lastEvents
        .slice(0, 20)
        .map(e => {
            const ts = e.timestamp ? new Date(e.timestamp).toISOString() : 'n/a';
            const summary = typeof e.payload === 'string'
                ? e.payload.slice(0, 160)
                : JSON.stringify(e.payload)?.slice(0, 160);
            return `- [${ts}] ${e.type} (${e.source}) ${summary || ''}`;
        })
        .join('\n');
}

export function buildAiRootFixPrompt(report: AiErrorReport): string {
    return [
        '---',
        'You are a Staff Engineer and AI reliability expert.',
        'Fix this AI failure from roots.',
        '',
        'App context:',
        '- App: PixelForge Studio (Vite + React + TS)',
        `- Tool: ${report.toolId}`,
        `- Operation: ${report.operation}`,
        `- Model: ${report.model}`,
        `- PromptId: ${report.promptId}${report.promptVersion ? ` (version ${report.promptVersion})` : ''}`,
        `- CorrelationId: ${report.correlationId}`,
        `- Severity: ${report.severity}`,
        '',
        'Error:',
        `- Category: ${report.taxonomy.category}`,
        `- Code: ${report.taxonomy.code}`,
        `- Message: ${report.userMessage}`,
        `- Developer details: ${report.developerMessage}`,
        '',
        'Request summary (redacted):',
        JSON.stringify(report.request, null, 2),
        '',
        'Response summary (redacted):',
        JSON.stringify(report.response ?? {}, null, 2),
        '',
        'Recent events:',
        formatEvents(report),
        '',
        'Tasks:',
        '1) Identify the true root cause, not symptoms',
        '2) Propose the strongest fix (code + architecture)',
        '3) Improve error handling and UX recovery',
        '4) Add guards:',
        '   - preflight checks',
        '   - schema validation',
        '   - retries/backoff rules',
        '5) Add tests to prevent recurrence',
        '',
        'Return:',
        '- Patch plan (files + steps)',
        '- Updated retry policy if needed',
        '- Updated prompt/schema recommendations',
        '',
        'Paste prompt template here',
        'Paste tool handler code here',
        '---',
    ].join('\n');
}
