/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Badge } from './Badge';
import { Button } from './Button';
import { CodeBlock } from './CodeBlock';
import { CopyButton } from './CopyButton';
import { Modal } from './Modal';
import { buildAiRootFixPrompt } from '../../ai/errors/aiError.aiPrompt.builder';
import { getUiHint } from '../../ai/errors/aiError.uiHints';
import type { AiErrorReport } from '../../ai/errors/aiError.types';

interface AiErrorPanelProps {
    report: AiErrorReport;
    isOpen: boolean;
    onClose: () => void;
    onRetry?: () => void;
    onAdjust?: () => void;
}

function formatHumanReport(report: AiErrorReport): string {
    return [
        `AI Failure - ${report.taxonomy.code} (${report.severity})`,
        `Tool: ${report.toolId} | Feature: ${report.feature} | Operation: ${report.operation}`,
        `Model: ${report.model}`,
        `User impact: ${report.userMessage}`,
        `Action: ${report.recommendedAction}`,
        `CorrelationId: ${report.correlationId}`,
    ].join('\n');
}

export const AiErrorPanel: React.FC<AiErrorPanelProps> = ({ report, isOpen, onClose, onRetry, onAdjust }) => {
    const [showDev, setShowDev] = useState(false);

    const humanReport = useMemo(() => formatHumanReport(report), [report]);
    const jsonReport = useMemo(() => JSON.stringify(report, null, 2), [report]);
    const fixPrompt = useMemo(() => buildAiRootFixPrompt(report), [report]);

    useEffect(() => {
        if (!isOpen) return;
        const handler = (event: KeyboardEvent) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                if (onRetry) onRetry();
                else if (onAdjust) onAdjust?.();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isOpen, onRetry, onAdjust]);

    const hint = getUiHint(report.taxonomy.code);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`AI Error: ${report.taxonomy.code}`}
            description={report.userMessage}
            size="xl"
        >
            <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center">
                    <Badge variant="error">{report.taxonomy.category}</Badge>
                    <Badge variant="warning">{report.severity}</Badge>
                    <Badge variant="default">Correlation: {report.correlationId}</Badge>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-md p-3 space-y-2">
                    <div className="text-sm font-semibold text-slate-800">{report.userMessage}</div>
                    <div className="text-xs text-slate-600">Next step: {report.recommendedAction}</div>
                    <div className="text-xs text-slate-500">Hint: {hint}</div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <CopyButton label="Copy Human Report" onCopy={() => navigator.clipboard.writeText(humanReport)} />
                    <CopyButton label="Copy JSON Report" onCopy={() => navigator.clipboard.writeText(jsonReport)} />
                    <CopyButton label="Copy AI Root Fix Prompt" onCopy={() => navigator.clipboard.writeText(fixPrompt)} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="space-y-1">
                        <div className="text-xs uppercase text-slate-500">Prompt</div>
                        <div className="text-slate-800">ID: {report.promptId}</div>
                        {report.promptVersion && <div className="text-slate-600">Version: {report.promptVersion}</div>}
                        {report.request.schemaId && <div className="text-slate-600">Schema: {report.request.schemaId}</div>}
                    </div>
                    <div className="space-y-1">
                        <div className="text-xs uppercase text-slate-500">Model</div>
                        <div className="text-slate-800">{report.model}</div>
                        <div className="text-slate-600">Operation: {report.operation}</div>
                    </div>
                </div>

                <div className="space-y-2">
                    <button
                        type="button"
                        className="text-xs text-indigo-600 underline"
                        onClick={() => setShowDev(v => !v)}
                    >
                        {showDev ? 'Hide' : 'Show'} developer details
                    </button>
                    {showDev && (
                        <div className="space-y-2">
                            <CodeBlock title="Developer Details" content={report.developerMessage} />
                            <CodeBlock title="Raw Error (redacted)" content={JSON.stringify(report.rawErrorRedacted ?? {}, null, 2)} />
                            <CodeBlock title="Request (redacted)" content={JSON.stringify(report.request, null, 2)} />
                            <CodeBlock title="Response (redacted)" content={JSON.stringify(report.response ?? {}, null, 2)} />
                        </div>
                    )}
                </div>

                <div>
                    <div className="text-xs uppercase text-slate-500 mb-1">Recent events</div>
                    <div className="max-h-40 overflow-auto border border-slate-200 rounded-md divide-y divide-slate-100">
                        {report.lastEvents.slice(0, 10).map(evt => (
                            <div key={evt.id} className="text-xs px-3 py-2">
                                <div className="font-semibold text-slate-800">{evt.type}</div>
                                <div className="text-slate-600 truncate">{JSON.stringify(evt.payload ?? {})}</div>
                            </div>
                        ))}
                        {!report.lastEvents.length && <div className="text-xs px-3 py-2 text-slate-500">No events captured.</div>}
                    </div>
                </div>

                <div className="flex justify-end gap-2">
                    {onAdjust && <Button variant="secondary" onClick={onAdjust}>Adjust settings</Button>}
                    {onRetry && <Button variant="primary" onClick={onRetry}>Retry</Button>}
                    <Button variant="ghost" onClick={onClose}>Close</Button>
                </div>
            </div>
        </Modal>
    );
};