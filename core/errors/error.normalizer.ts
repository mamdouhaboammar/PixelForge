/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { NormalizedError } from './error.types';
import { parseStack } from './error.stack.parser';

function coerceError(error: unknown): Error {
    if (error instanceof Error) return error;
    if (typeof error === 'string') return new Error(error);
    if (typeof error === 'object' && error !== null) {
        const maybeError = error as { message?: string; name?: string };
        const e = new Error(maybeError.message || 'Unknown error');
        e.name = maybeError.name || 'Error';
        return e;
    }
    return new Error('Unknown error');
}

export function normalizeError(error: unknown): NormalizedError {
    const normalized = coerceError(error);
    const frames = parseStack(normalized.stack);

    return {
        name: normalized.name || 'Error',
        message: normalized.message || 'Unknown error',
        stack: normalized.stack,
        frames,
    };
}
