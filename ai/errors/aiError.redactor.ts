/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { AiRunInput } from '../client/ai.types';
import type { AiRequestSummary, AiResponseSummary, RedactedSummary } from './aiError.types';

const SECRET_KEYS = /(apiKey|token|secret|authorization|cookie)/i;
const IMAGE_KEYS = /(image|thumbnail|base64|blob)/i;

function redactValue(value: unknown): unknown {
    if (value === null || value === undefined) return value;
    if (typeof value === 'string') {
        if (SECRET_KEYS.test(value)) return '[REDACTED_SECRET]';
        if (value.length > 2000) return `[TRUNCATED_${value.length}_CHARS]`;
        if (value.startsWith('data:image')) return '[IMAGE_DATA]';
        return value;
    }
    if (Array.isArray(value)) {
        return value.slice(0, 20).map(redactValue);
    }
    if (typeof value === 'object') {
        const clean: Record<string, any> = {};
        Object.entries(value as Record<string, any>).forEach(([k, v]) => {
            if (SECRET_KEYS.test(k)) {
                clean[k] = '[REDACTED_SECRET]';
            } else if (IMAGE_KEYS.test(k) && typeof v === 'string') {
                clean[k] = '[IMAGE_DATA]';
            } else {
                clean[k] = redactValue(v);
            }
        });
        return clean;
    }
    return value;
}

export function summarizeInput(input: AiRunInput): RedactedSummary {
    return {
        textExcerpt: input.text?.slice(0, 280),
        images: input.images?.map(img => ({
            id: img.id,
            mime: img.mime,
            bytes: img.bytes,
        })),
        params: input.params ? (redactValue(input.params) as Record<string, any>) : undefined,
    };
}

export function summarizeResponse(raw: any): AiResponseSummary {
    if (!raw) return {};
    if (typeof raw === 'string') {
        return { bodyExcerpt: raw.slice(0, 320) };
    }

    if (typeof raw === 'object') {
        const bodyExcerpt = JSON.stringify(redactValue(raw)).slice(0, 320);
        return { bodyExcerpt };
    }

    return { bodyExcerpt: String(raw).slice(0, 320) };
}

export function redactRequest(request: AiRequestSummary): AiRequestSummary {
    return {
        ...request,
        input: {
            ...request.input,
            params: request.input.params ? (redactValue(request.input.params) as Record<string, any>) : undefined,
        },
    };
}

export function redactRawError(raw: unknown): any {
    try {
        return redactValue(raw);
    } catch {
        return '[UNSERIALIZABLE_ERROR]';
    }
}
