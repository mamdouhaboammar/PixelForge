/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ErrorReport, LikelyComponent } from './error.types';

function formatComponents(components: LikelyComponent[]): string {
    if (!components.length) return 'unknown (stack did not contain app frames)';
    return components
        .map(c => `- ${c.name}${c.path ? ` (${c.path})` : ''} [confidence=${Math.round(c.confidence * 100)}%]`)
        .join('\n');
}

function formatEvents(report: ErrorReport): string {
    if (!report.lastEvents.length) return 'No recent events captured. Ask the user for steps.';
    return report.lastEvents
        .slice(-20)
        .map(e => {
            const ts = e.ts ? new Date(e.ts).toISOString() : 'n/a';
            const summary = typeof e.payload === 'string'
                ? e.payload.slice(0, 140)
                : JSON.stringify(e.payload)?.slice(0, 140);
            return `- [${ts}] ${e.type}${e.channel ? ` (${e.channel})` : ''}${summary ? ` :: ${summary}` : ''}`;
        })
        .join('\n');
}

export function buildAIDebugPrompt(report: ErrorReport, componentCode?: string): string {
    const codeSection = componentCode?.trim() || 'Component source not available at runtime. Paste the suspected component code here.';
    const stack = report.stack.raw || report.stack.parsed.map(f => f.raw || `${f.method || f.file || 'frame'}`).join('\n');
    const reproHints = report.reproHints.length ? report.reproHints.join('\n') : 'Request repro steps from the user.';

    return [
        '---',
        'You are a Staff Engineer.',
        'Please review this component:',
        '<<COMPONENT_CODE_HERE>>',
        '',
        'Context:',
        '- App: PixelForge Studio (Vite + React + TS)',
        `- Feature/Tool: ${report.tool || report.feature || 'unknown'}`,
        `- Route: ${report.route}`,
        `- Error summary: ${report.error.message}`,
        `- Error type: ${report.error.name}`,
        '- Stack trace:',
        '<<STACK>>',
        '',
        'Likely affected components:',
        '<<COMPONENT_LIST_WITH_PATHS_AND_CONFIDENCE>>',
        '',
        'Recent user/system events:',
        '<<LAST_EVENTS>>',
        '',
        'Repro hints:',
        '<<REPRO_HINTS>>',
        '',
        'Tasks:',
        '1) Identify root cause, not symptoms',
        '2) Propose the strongest fix with minimal risk',
        '3) Provide a patch plan (files + steps)',
        '4) Add guards/tests to prevent recurrence',
        '5) Improve UX so failure is recoverable',
        '',
        'Now fix it from roots.',
        '---',
    ].join('\n')
        .replace('<<COMPONENT_CODE_HERE>>', codeSection)
        .replace('<<STACK>>', stack)
        .replace('<<COMPONENT_LIST_WITH_PATHS_AND_CONFIDENCE>>', formatComponents(report.likelyComponents))
        .replace('<<LAST_EVENTS>>', formatEvents(report))
        .replace('<<REPRO_HINTS>>', reproHints);
}
