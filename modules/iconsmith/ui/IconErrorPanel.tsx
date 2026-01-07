/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState } from 'react';
import { AlertCircle, Copy, RefreshCw, ChevronDown, CheckCircle, ExternalLink } from 'lucide-react';
import { Button } from '../../../ui/components/Button';
import { IconError } from '../state/iconsmith.types';

interface IconErrorPanelProps {
    error: IconError;
    onRetry: () => void;
    timings?: Record<string, number>;
}

// Error code to user-friendly message mapping
const ERROR_TITLES: Record<string, string> = {
    NETWORK_TIMEOUT: 'Connection Timed Out',
    API_KEY_MISSING: 'API Key Missing',
    MODEL_UNAVAILABLE: 'Model Temporarily Unavailable',
    RATE_LIMIT: 'Rate Limit Reached',
    SVG_EXTRACTION_FAILED: 'SVG Generation Failed',
    SVG_VALIDATION_FAILED: 'SVG Quality Check Failed',
    INVALID_RESPONSE: 'Invalid Response',
    UNKNOWN: 'Generation Failed',
};

// Suggested actions per error type
const ERROR_SUGGESTIONS: Record<string, string> = {
    NETWORK_TIMEOUT: 'Check your internet connection and try again.',
    API_KEY_MISSING: 'Please configure your Gemini API key in settings.',
    MODEL_UNAVAILABLE: 'The AI model is temporarily busy. Wait a moment and retry.',
    RATE_LIMIT: 'You\'ve made too many requests. Please wait a few seconds.',
    SVG_EXTRACTION_FAILED: 'Try a simpler prompt or adjust the style settings.',
    SVG_VALIDATION_FAILED: 'The generated SVG needs cleanup. Click Retry to regenerate.',
    INVALID_RESPONSE: 'The AI returned unexpected data. Try rephrasing your prompt.',
    UNKNOWN: 'An unexpected error occurred. Please try again.',
};

export function IconErrorPanel({ error, onRetry, timings }: IconErrorPanelProps) {
    const [showDetails, setShowDetails] = useState(false);
    const [copied, setCopied] = useState(false);

    const copyDebugInfo = async () => {
        const debugPackage = {
            timestamp: new Date().toISOString(),
            iconsmithVersion: '1.0.0',
            error: {
                code: error.code,
                stage: error.stage,
                requestId: error.requestId,
                messageUser: error.messageUser,
                messageDev: error.messageDev || error.devMessage,
                promptSnapshot: error.promptSnapshot?.slice(0, 200),
            },
            environment: {
                userAgent: navigator.userAgent.slice(0, 100),
                platform: navigator.platform,
                language: navigator.language,
            },
            timings: timings || {},
            affectedComponents: [
                'icon.pipeline',
                'icon.sanitizer',
                'icon.optimizer',
                'IconsmithWorkspace',
            ],
            suggestedFix: ERROR_SUGGESTIONS[error.code] || ERROR_SUGGESTIONS.UNKNOWN,
        };

        const debugInfo = JSON.stringify(debugPackage, null, 2);

        try {
            await navigator.clipboard.writeText(debugInfo);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            console.error('Failed to copy debug info:', e);
        }
    };

    const errorTitle = ERROR_TITLES[error.code] || ERROR_TITLES.UNKNOWN;
    const suggestion = ERROR_SUGGESTIONS[error.code] || ERROR_SUGGESTIONS.UNKNOWN;

    return (
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-6 space-y-4">
            <div className="flex items-start gap-4">
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                    <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-red-900 dark:text-red-200">
                        {errorTitle}
                    </h3>
                    <p className="text-red-700 dark:text-red-300 mt-1">
                        {error.messageUser || error.devMessage || 'Something went wrong.'}
                    </p>

                    {/* Suggestion */}
                    <p className="text-sm text-red-600 dark:text-red-400 mt-2 italic">
                        💡 {suggestion}
                    </p>

                    <button
                        type="button"
                        onClick={() => setShowDetails(!showDetails)}
                        className="mt-3 text-xs inline-flex items-center gap-1 text-red-700 dark:text-red-300 hover:underline"
                    >
                        <ChevronDown className={`w-4 h-4 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
                        {showDetails ? 'Hide' : 'View'} technical details
                    </button>

                    {showDetails && (
                        <div className="mt-2 p-3 bg-red-100/50 dark:bg-black/20 rounded text-xs font-mono text-red-800 dark:text-red-300 overflow-x-auto space-y-1">
                            <div><strong>Error Code:</strong> {error.code}</div>
                            {error.stage && <div><strong>Pipeline Stage:</strong> {error.stage}</div>}
                            {error.requestId && <div><strong>Request ID:</strong> {error.requestId}</div>}
                            {error.promptSnapshot && (
                                <div>
                                    <strong>Prompt:</strong>{' '}
                                    <span className="break-all">{error.promptSnapshot.slice(0, 100)}...</span>
                                </div>
                            )}
                            {error.messageDev && (
                                <div>
                                    <strong>Technical Detail:</strong>{' '}
                                    <span className="break-all">{error.messageDev}</span>
                                </div>
                            )}
                            {timings && Object.keys(timings).length > 0 && (
                                <div>
                                    <strong>Timings:</strong>{' '}
                                    {Object.entries(timings).map(([k, v]) => `${k}: ${v}ms`).join(', ')}
                                </div>
                            )}
                            <div className="mt-2 pt-2 border-t border-red-200 dark:border-red-800">
                                <a
                                    href="https://ai.google.dev/gemini-api/docs/troubleshooting"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                                >
                                    <ExternalLink className="w-3 h-3" />
                                    Gemini API Troubleshooting
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={copyDebugInfo}
                    className="text-red-700 border-red-200 hover:bg-red-100 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/30"
                >
                    {copied ? (
                        <>
                            <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                            Copied!
                        </>
                    ) : (
                        <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy Debug Info
                        </>
                    )}
                </Button>
                <Button
                    variant="primary"
                    size="sm"
                    onClick={onRetry}
                    className="bg-red-600 hover:bg-red-700 text-white border-transparent"
                >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retry
                </Button>
            </div>
        </div>
    );
}