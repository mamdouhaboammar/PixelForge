/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useMemo, useState } from 'react';
import { AlertTriangle, Home, RefreshCw, RotateCcw, Shield, Workflow } from 'lucide-react';
import { useClipboardPayloads, useCopyHandler } from '../../core/errors/error.hooks';
import { ErrorReport } from '../../core/errors/error.types';
import CopyButton from './CopyButton';
import CodeBlock from './CodeBlock';

interface ErrorPanelProps {
    report: ErrorReport | null;
    onRetry?: () => void;
    onResetTool?: () => void;
    onReload?: () => void;
    onGoHome?: () => void;
    componentCode?: string;
}

function formatConfidence(confidence?: number): string {
    if (confidence === undefined) return 'n/a';
    return `${Math.round(confidence * 100)}%`;
}

export const ErrorPanel: React.FC<ErrorPanelProps> = ({
    report,
    onRetry,
    onResetTool,
    onReload,
    onGoHome,
    componentCode,
}) => {
    const [localComponentCode, setLocalComponentCode] = useState(componentCode || '');
    const payloads = useClipboardPayloads(report, componentCode || localComponentCode);
    const copyHuman = useCopyHandler(payloads?.human);
    const copyJson = useCopyHandler(payloads?.json);
    const copyAI = useCopyHandler(payloads?.ai);

    const stackContent = useMemo(() => {
        if (!report) return 'Stack unavailable';
        if (report.stack.raw) return report.stack.raw;
        if (report.stack.parsed.length === 0) return 'Stack unavailable';
        return report.stack.parsed.map(frame => frame.raw || `${frame.method || 'fn'} (${frame.file || 'unknown'})`).join('\n');
    }, [report]);

    if (!report) {
        return (
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 max-w-4xl mx-auto">
                <div className="flex items-center gap-3 text-red-600 mb-4">
                    <AlertTriangle />
                    <div>
                        <h2 className="font-semibold text-lg">An error occurred</h2>
                        <p className="text-sm text-gray-600">Details were not captured. Try again or reload.</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    {onRetry && <button onClick={onRetry} className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium">Retry</button>}
                    {onReload && <button onClick={onReload} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium">Reload</button>}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 max-w-6xl mx-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                        <AlertTriangle />
                    </div>
                    <div>
                        <div className="inline-flex items-center gap-2 px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 mb-2">
                            <Shield size={14} />
                            Severity {report.severity}
                        </div>
                        <h2 className="text-xl font-semibold text-gray-900">Something went wrong</h2>
                        <p className="text-sm text-gray-600">
                            {report.error.name}: {report.error.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            Route: {report.route} • Tool: {report.tool || report.feature || 'unknown'} • Build: {report.build} • Version: {report.appVersion}
                        </p>
                    </div>
                </div>
                <div className="flex gap-2 flex-wrap justify-end">
                    {payloads && (
                        <>
                            <CopyButton label="Copy Human Report" onCopy={copyHuman} />
                            <CopyButton label="Copy JSON Report" onCopy={copyJson} />
                            <CopyButton label="Copy AI Debug Prompt" onCopy={copyAI} />
                        </>
                    )}
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-2">
                        <Workflow size={16} />
                        Likely affected components
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                        {report.likelyComponents.map((component, idx) => (
                            <li key={`${component.name}-${idx}`} className="flex items-start justify-between gap-2">
                                <div>
                                    <div className="font-medium">{component.name}</div>
                                    {component.path && <div className="text-xs text-gray-500">{component.path}</div>}
                                </div>
                                <span className="text-xs text-gray-500">confidence {formatConfidence(component.confidence)}</span>
                            </li>
                        ))}
                        {!report.likelyComponents.length && <li className="text-gray-500 text-sm">Unknown (share repro steps)</li>}
                    </ul>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-800 mb-2">Repro hints</h3>
                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                        {report.reproHints.map((hint, idx) => (
                            <li key={idx}>{hint}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                <CodeBlock title="Stack trace" content={stackContent} />
                <div className="space-y-4">
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-semibold text-gray-800">Recent events</h3>
                            <span className="text-xs text-gray-500">showing {Math.min(12, report.lastEvents.length)} of {report.lastEvents.length}</span>
                        </div>
                        <div className="space-y-2 max-h-64 overflow-auto pr-1">
                            {report.lastEvents.slice(-12).map((event, idx) => (
                                <div key={`${event.id}-${idx}`} className="bg-white rounded border border-gray-200 p-2">
                                    <div className="flex items-center justify-between text-xs text-gray-600">
                                        <span className="font-semibold text-gray-800">{event.type}</span>
                                        <span>{event.channel || 'n/a'}</span>
                                    </div>
                                    <div className="text-[11px] text-gray-500">
                                        {event.ts ? new Date(event.ts).toLocaleTimeString() : ''}
                                    </div>
                                    {event.payload && (
                                        <pre className="text-[11px] text-gray-700 bg-gray-100 rounded px-2 py-1 overflow-auto max-h-20">
                                            {typeof event.payload === 'string' ? event.payload : JSON.stringify(event.payload, null, 2)}
                                        </pre>
                                    )}
                                </div>
                            ))}
                            {!report.lastEvents.length && <div className="text-sm text-gray-500">No events captured</div>}
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                        <h3 className="text-sm font-semibold text-gray-800 mb-2">Component code (optional)</h3>
                        <p className="text-xs text-gray-600 mb-2">
                            We cannot automatically load compiled component source. Paste the suspected component code to embed it into the AI debug prompt.
                        </p>
                        <textarea
                            className="w-full border border-gray-200 rounded-lg p-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-200"
                            rows={4}
                            value={localComponentCode}
                            onChange={(e) => setLocalComponentCode(e.target.value)}
                            placeholder="<Component /> source..."
                        />
                    </div>
                </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                    >
                        <RefreshCw size={16} />
                        Retry
                    </button>
                )}
                {onResetTool && (
                    <button
                        type="button"
                        onClick={onResetTool}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50"
                    >
                        <RotateCcw size={16} />
                        Reset tool state
                    </button>
                )}
                {onGoHome && (
                    <button
                        type="button"
                        onClick={onGoHome}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50"
                    >
                        <Home size={16} />
                        Back to dashboard
                    </button>
                )}
                {onReload && (
                    <button
                        type="button"
                        onClick={onReload}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50"
                    >
                        Reload app
                    </button>
                )}
            </div>
        </div>
    );
};

export default ErrorPanel;
