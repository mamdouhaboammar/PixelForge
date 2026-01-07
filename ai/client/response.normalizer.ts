/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { ZodSchema } from 'zod';
import type { AiExpectedShape, AiTransportResponse } from './ai.types';

interface NormalizeOptions {
    schemaLookup?: (id: string) => ZodSchema | undefined;
}

export function normalizeResponse<T = any>(
    transport: AiTransportResponse,
    expected: AiExpectedShape,
    options: NormalizeOptions = {},
): T {
    const body = transport.raw;

    if (!body) {
        throw new Error('Empty response body');
    }

    // Google style candidate extraction
    const candidate = body.candidates?.[0];
    const parts = candidate?.content?.parts || [];

    let value: any;

    switch (expected.outputType) {
        case 'image': {
            const imagePart = parts.find((p: any) => p.inlineData);
            if (!imagePart?.inlineData?.data) throw new Error('No image content returned');
            value = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            break;
        }
        case 'json': {
            const textPart = parts.find((p: any) => typeof p.text === 'string')?.text || candidate?.content?.parts?.[0]?.text || body.text;
            if (!textPart) throw new Error('No text returned to parse as JSON');
            try {
                value = JSON.parse(textPart);
            } catch (error) {
                throw new Error(`JSON parse failed: ${(error as Error).message}`);
            }
            break;
        }
        case 'mixed':
        case 'text':
        default: {
            const textPart = parts.find((p: any) => typeof p.text === 'string')?.text || candidate?.content?.parts?.[0]?.text || body.text;
            if (!textPart) throw new Error('No text returned');
            value = textPart;
        }
    }

    if (expected.schemaId && options.schemaLookup) {
        const schema = options.schemaLookup(expected.schemaId);
        if (!schema) {
            throw new Error(`Schema not found: ${expected.schemaId}`);
        }
        const parsed = schema.safeParse(value);
        if (!parsed.success) {
            throw new Error(`Schema validation failed: ${parsed.error.message}`);
        }
        return parsed.data as T;
    }

    return value as T;
}
