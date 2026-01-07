/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { ZodSchema } from 'zod';

export type AiOutputType = 'text' | 'json' | 'image' | 'mixed';

export interface AiRunInput {
    text?: string;
    images?: { id: string; mime: string; bytes?: number; data?: string }[];
    params?: Record<string, any>;
}

export interface AiExpectedShape {
    schemaId?: string;
    outputType: AiOutputType;
}

export interface AiRunSpec {
    toolId: string;
    feature: string;
    operation: string;
    model: string;
    promptId: string;
    input: AiRunInput;
    expected: AiExpectedShape;
    correlationId: string;
}

export interface AiTransportRequest {
    model: string;
    payload: any;
    signal: AbortSignal;
    expected: AiExpectedShape;
}

export interface AiTransportResponse {
    status: number;
    raw: any;
    durationMs: number;
}

export interface AiSuccessMeta {
    model: string;
    durationMs: number;
    retryCount: number;
    correlationId: string;
}

export type AiResult<T> =
    | { ok: true; data: T; meta: AiSuccessMeta }
    | { ok: false; error: import('../errors/aiError.types').AiErrorReport };

export type SchemaLookup = (id: string) => ZodSchema | undefined;
