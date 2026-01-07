/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { AppEvent } from '../../core/EventTypes';
import type { AiExpectedShape, AiRunInput, AiRunSpec } from '../client/ai.types';

export type AiErrorCategory =
    | 'NETWORK'
    | 'AUTH'
    | 'RATE_LIMIT'
    | 'REQUEST_VALIDATION'
    | 'RESPONSE_VALIDATION'
    | 'SAFETY'
    | 'SERVER'
    | 'CLIENT_BUG'
    | 'TOOL_PIPELINE';

export type AiErrorCode =
    | 'AI_NET_OFFLINE'
    | 'AI_NET_DNS'
    | 'AI_NET_TIMEOUT'
    | 'AI_NET_CONNECTION_RESET'
    | 'AI_AUTH_MISSING_KEY'
    | 'AI_AUTH_INVALID_KEY'
    | 'AI_AUTH_FORBIDDEN'
    | 'AI_LIMIT_RATE'
    | 'AI_LIMIT_QUOTA'
    | 'AI_LIMIT_CONCURRENCY'
    | 'AI_REQ_INVALID_MODEL'
    | 'AI_REQ_INVALID_MIME'
    | 'AI_REQ_PAYLOAD_TOO_LARGE'
    | 'AI_REQ_BAD_PARAMETERS'
    | 'AI_RES_EMPTY'
    | 'AI_RES_INVALID_JSON'
    | 'AI_RES_SCHEMA_MISMATCH'
    | 'AI_RES_UNSUPPORTED_FORMAT'
    | 'AI_SAFE_BLOCKED'
    | 'AI_SAFE_REDACTED'
    | 'AI_SAFE_UNKNOWN'
    | 'AI_SRV_5XX'
    | 'AI_SRV_OVERLOADED'
    | 'AI_SRV_MAINTENANCE'
    | 'AI_CLIENT_PARSE_FAIL'
    | 'AI_CLIENT_SERIALIZE_FAIL'
    | 'AI_CLIENT_UNKNOWN'
    | 'AI_PIPELINE_CANCELLED'
    | 'AI_PIPELINE_STALE_STATE'
    | 'AI_PIPELINE_CONFLICT';

export type AiSeverity = 'P0' | 'P1' | 'P2';

export interface AiTaxonomyEntry {
    category: AiErrorCategory;
    code: AiErrorCode;
    severity: AiSeverity;
    userMessage: string;
    developerMessage: string;
    recommendedAction: string;
}

export interface AiErrorDetails {
    category: AiErrorCategory;
    code: AiErrorCode;
    severity: AiSeverity;
    message: string;
    developerMessage: string;
    recommendedAction: string;
    rawError?: unknown;
    cause?: Error;
}

export interface RedactedSummary {
    textExcerpt?: string;
    images?: { id: string; bytes?: number; mime?: string }[];
    params?: Record<string, any>;
}

export interface AiRequestSummary {
    model: string;
    promptId: string;
    promptVersion?: string;
    schemaId?: string;
    input: RedactedSummary;
}

export interface AiResponseSummary {
    status?: number;
    bodyExcerpt?: string;
    bytes?: number;
}

export interface AiEnvironmentInfo {
    appVersion?: string;
    build?: string;
    browser?: {
        userAgent?: string;
        language?: string;
        platform?: string;
        viewport?: string;
    };
}

export interface AiErrorReport {
    id: string;
    timestamp: string;
    toolId: string;
    feature: string;
    operation: string;
    model: string;
    promptId: string;
    promptVersion?: string;
    schemaId?: string;
    request: AiRequestSummary;
    response?: AiResponseSummary;
    taxonomy: { category: AiErrorCategory; code: AiErrorCode };
    severity: AiSeverity;
    userMessage: string;
    developerMessage: string;
    recommendedAction: string;
    correlationId: string;
    jobId?: string;
    lastEvents: AppEvent[];
    environment: AiEnvironmentInfo;
    reproHints: string[];
    rawErrorRedacted?: any;
    devDetails?: Record<string, any>;
}

export interface AiErrorContext {
    spec: AiRunSpec;
    expected: AiExpectedShape;
    input: AiRunInput;
    correlationId: string;
    jobId?: string;
    promptVersion?: string;
    responseStatus?: number;
    responseBody?: any;
    lastEvents?: AppEvent[];
    durationMs?: number;
    retryCount?: number;
}
