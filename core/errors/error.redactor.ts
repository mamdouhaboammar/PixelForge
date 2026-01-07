/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { BLOB_PLACEHOLDER, LARGE_STRING_THRESHOLD, SECRET_PLACEHOLDER } from './error.constants';

const SECRET_KEY_REGEX = /(api[_-]?key|token|secret|authorization|bearer|session|credential)/i;
const SECRET_VALUE_REGEX = /(sk-[a-z0-9]{20,}|AIza[0-9A-Za-z-_]{30,}|Bearer\s+[A-Za-z0-9\.\-_]+)/gi;
const BASE64_REGEX = /^(?:[A-Za-z0-9+\/]{4})*(?:[A-Za-z0-9+\/]{2}==|[A-Za-z0-9+\/]{3}=)?$/;

function sanitizeString(value: string): { value: string; redactions: number } {
    let redactions = 0;
    let sanitized = value;

    // Remove obvious secrets
    if (SECRET_VALUE_REGEX.test(value)) {
        sanitized = value.replace(SECRET_VALUE_REGEX, SECRET_PLACEHOLDER);
        redactions++;
    }

    // Strip data URLs and large blobs
    if (value.startsWith('data:image') || (value.length > LARGE_STRING_THRESHOLD && BASE64_REGEX.test(value.slice(0, 100)))) {
        redactions++;
        return {
            value: `${BLOB_PLACEHOLDER} length=${value.length}`,
            redactions,
        };
    }

    // Truncate excessively large strings to avoid bloat
    if (value.length > LARGE_STRING_THRESHOLD) {
        redactions++;
        return {
            value: `${sanitized.slice(0, 200)}… [truncated length=${value.length}]`,
            redactions,
        };
    }

    return { value: sanitized, redactions };
}

function sanitizeValue(value: unknown, key?: string): { value: unknown; redactions: number } {
    if (value === null || value === undefined) {
        return { value, redactions: 0 };
    }

    // Any secret-like keys get fully redacted
    if (key && SECRET_KEY_REGEX.test(key)) {
        return { value: SECRET_PLACEHOLDER, redactions: 1 };
    }

    if (typeof value === 'string') {
        return sanitizeString(value);
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
        return { value, redactions: 0 };
    }

    if (Array.isArray(value)) {
        let redactions = 0;
        const next = value.slice(0, 50).map(entry => {
            const result = sanitizeValue(entry);
            redactions += result.redactions;
            return result.value;
        });
        if (value.length > next.length) {
            redactions++;
            next.push(`[truncated ${value.length - next.length} items]`);
        }
        return { value: next, redactions };
    }

    if (typeof value === 'object') {
        let redactions = 0;
        const output: Record<string, unknown> = {};
        Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
            const result = sanitizeValue(v, k);
            redactions += result.redactions;
            output[k] = result.value;
        });
        return { value: output, redactions };
    }

    // Drop functions/symbols
    return { value: undefined, redactions: 0 };
}

export function redactSensitiveData<T>(input: T): { data: T; redactedKeysCount: number } {
    const { value, redactions } = sanitizeValue(input as unknown);
    return {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        data: value as T,
        redactedKeysCount: redactions,
    };
}
