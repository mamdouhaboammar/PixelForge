/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * (c) OpenOps Studio
 * AI Debug Panel
 * 
 * Dev-only floating panel showing AI request traces.
 * Toggle with Ctrl+Shift+D.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
    getTraces,
    subscribeToTraces,
    generateDebugPrompt,
    clearTraces,
    type AITrace
} from './aiTrace';
import { Bug, X, Copy, Check, Trash2, ChevronDown, ChevronRight } from 'lucide-react';

// ============================================
// Dev Mode Check
// ============================================

const IS_DEV = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.DEV : true;

// ============================================
// Component
// ============================================

export const DebugPanel: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [traces, setTraces] = useState<AITrace[]>([]);
    const [selectedTraceId, setSelectedTraceId] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());

    // Subscribe to trace updates
    useEffect(() => {
        setTraces(getTraces() as AITrace[]);
        const unsubscribe = subscribeToTraces((newTraces) => {
            setTraces(newTraces);
        });
        return unsubscribe;
    }, []);

    // Keyboard shortcut: Ctrl+Shift+D
    useEffect(() => {
        if (!IS_DEV) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                setIsOpen(prev => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Only render in dev mode
    if (!IS_DEV) return null;

    const selectedTrace = traces.find(t => t.id === selectedTraceId);

    const handleCopy = async () => {
        if (!selectedTraceId) return;
        const debugPrompt = generateDebugPrompt(selectedTraceId);
        await navigator.clipboard.writeText(debugPrompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleClear = () => {
        clearTraces();
        setSelectedTraceId(null);
    };

    const toggleStepExpand = (stepName: string) => {
        setExpandedSteps(prev => {
            const next = new Set(prev);
            if (next.has(stepName)) {
                next.delete(stepName);
            } else {
                next.add(stepName);
            }
            return next;
        });
    };

    const formatTime = (ms: number) => {
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(1)}s`;
    };

    // Floating toggle button
    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-4 right-4 z-[9999] p-3 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 transition-colors"
                title="Open AI Debug Panel (Ctrl+Shift+D)"
            >
                <Bug size={20} />
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-[9999] pointer-events-none">
            {/* Panel */}
            <div className="absolute right-0 top-0 bottom-0 w-[500px] max-w-full bg-gray-900 text-gray-100 shadow-2xl pointer-events-auto flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
                    <div className="flex items-center gap-2">
                        <Bug size={18} className="text-purple-400" />
                        <span className="font-bold text-sm">AI Debug Panel</span>
                        <span className="text-xs text-gray-500">({traces.length} traces)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleClear}
                            className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-red-400 transition-colors"
                            title="Clear all traces"
                        >
                            <Trash2 size={16} />
                        </button>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-white transition-colors"
                            title="Close (Ctrl+Shift+D)"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>

                {/* Split View */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Trace List */}
                    <div className="w-48 border-r border-gray-700 overflow-y-auto">
                        {traces.length === 0 ? (
                            <div className="p-4 text-gray-500 text-xs text-center">
                                No traces yet. Make an AI request to see traces here.
                            </div>
                        ) : (
                            traces.map(trace => (
                                <button
                                    key={trace.id}
                                    onClick={() => setSelectedTraceId(trace.id)}
                                    className={`w-full text-left px-3 py-2 border-b border-gray-800 hover:bg-gray-800 transition-colors ${selectedTraceId === trace.id ? 'bg-gray-800' : ''
                                        }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <div
                                            className={`w-2 h-2 rounded-full ${trace.status === 'success' ? 'bg-green-500' :
                                                    trace.status === 'error' ? 'bg-red-500' :
                                                        'bg-yellow-500 animate-pulse'
                                                }`}
                                        />
                                        <span className="text-xs font-medium truncate">{trace.action}</span>
                                    </div>
                                    <div className="text-[10px] text-gray-500 mt-0.5">
                                        {trace.tool} | {trace.endTime ? formatTime(trace.endTime - trace.startTime) : 'in progress'}
                                    </div>
                                </button>
                            ))
                        )}
                    </div>

                    {/* Trace Details */}
                    <div className="flex-1 overflow-y-auto p-4">
                        {!selectedTrace ? (
                            <div className="text-gray-500 text-sm text-center mt-8">
                                Select a trace to view details
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {/* Header */}
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-lg">{selectedTrace.action}</h3>
                                        <div className="text-xs text-gray-400">
                                            {selectedTrace.tool} | ID: {selectedTrace.id.slice(0, 8)}...
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCopy}
                                        className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors ${copied
                                                ? 'bg-green-500/20 text-green-400'
                                                : 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
                                            }`}
                                    >
                                        {copied ? <Check size={14} /> : <Copy size={14} />}
                                        {copied ? 'Copied!' : 'Copy Debug'}
                                    </button>
                                </div>

                                {/* Status */}
                                <div className={`inline-flex items-center gap-2 px-2 py-1 rounded text-xs font-medium ${selectedTrace.status === 'success' ? 'bg-green-500/20 text-green-400' :
                                        selectedTrace.status === 'error' ? 'bg-red-500/20 text-red-400' :
                                            'bg-yellow-500/20 text-yellow-400'
                                    }`}>
                                    {selectedTrace.status.toUpperCase()}
                                    {selectedTrace.endTime && (
                                        <span className="text-gray-400">
                                            {formatTime(selectedTrace.endTime - selectedTrace.startTime)}
                                        </span>
                                    )}
                                </div>

                                {/* Steps Timeline */}
                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Steps</h4>
                                    <div className="space-y-1">
                                        {selectedTrace.steps.map((step, i) => {
                                            const relTime = step.timestamp - selectedTrace.startTime;
                                            const hasData = step.data && Object.keys(step.data).length > 0;
                                            const isExpanded = expandedSteps.has(`${selectedTrace.id}-${i}`);

                                            return (
                                                <div key={i} className="bg-gray-800 rounded overflow-hidden">
                                                    <button
                                                        className={`w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-gray-750 transition-colors ${step.error ? 'text-red-400' : ''
                                                            }`}
                                                        onClick={() => hasData && toggleStepExpand(`${selectedTrace.id}-${i}`)}
                                                    >
                                                        {hasData && (
                                                            isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />
                                                        )}
                                                        {!hasData && <div className="w-3" />}
                                                        <span className="text-gray-500">+{relTime}ms</span>
                                                        <span className="font-medium">{step.name}</span>
                                                    </button>
                                                    {isExpanded && step.data && (
                                                        <pre className="px-3 py-2 text-[10px] text-gray-400 bg-gray-850 border-t border-gray-700 overflow-x-auto">
                                                            {JSON.stringify(step.data, null, 2)}
                                                        </pre>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Error Details */}
                                {selectedTrace.error && (
                                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                                        <h4 className="text-xs font-bold text-red-400 uppercase mb-2">Error</h4>
                                        <div className="space-y-2 text-xs">
                                            <div>
                                                <span className="text-gray-400">Code: </span>
                                                <code className="text-red-400">{selectedTrace.error.code}</code>
                                            </div>
                                            <div>
                                                <span className="text-gray-400">Message: </span>
                                                <span>{selectedTrace.error.message}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-400">Hint: </span>
                                                <span className="text-yellow-400">{selectedTrace.error.hint}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-400">Retryable: </span>
                                                <span className={selectedTrace.error.retryable ? 'text-green-400' : 'text-red-400'}>
                                                    {selectedTrace.error.retryable ? 'Yes' : 'No'}
                                                </span>
                                            </div>
                                            <details className="mt-2">
                                                <summary className="cursor-pointer text-gray-400 hover:text-gray-300">
                                                    Technical Details
                                                </summary>
                                                <pre className="mt-2 p-2 bg-gray-900 rounded text-[10px] overflow-x-auto whitespace-pre-wrap">
                                                    {selectedTrace.error.technical}
                                                </pre>
                                            </details>
                                        </div>
                                    </div>
                                )}

                                {/* Result Summary */}
                                {selectedTrace.resultSummary && (
                                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                                        <h4 className="text-xs font-bold text-green-400 uppercase mb-1">Result</h4>
                                        <p className="text-xs text-gray-300">{selectedTrace.resultSummary}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-4 py-2 bg-gray-800 border-t border-gray-700 text-[10px] text-gray-500">
                    Press Ctrl+Shift+D to toggle | Dev mode only
                </div>
            </div>
        </div>
    );
};
