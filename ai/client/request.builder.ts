/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { ModelRouter } from './ModelRouter';
import type { AiRunSpec, AiTransportRequest } from './ai.types';

const MAX_PAYLOAD_BYTES = 8 * 1024 * 1024; // 8MB cap to avoid accidental image bloat

function estimateSize(spec: AiRunSpec): number {
    let size = spec.input.text ? spec.input.text.length : 0;
    spec.input.images?.forEach(img => {
        size += img.bytes ?? img.data?.length ?? 0;
    });
    size += JSON.stringify(spec.input.params || {}).length;
    return size;
}

export function buildTransportRequest(spec: AiRunSpec, signal: AbortSignal): AiTransportRequest {
    if (!ModelRouter.isSupported(spec.model)) {
        throw new Error(`Unsupported model ${spec.model}`);
    }

    if (!spec.input.text && (!spec.input.images || spec.input.images.length === 0)) {
        throw new Error('Missing AI input');
    }

    const payloadSize = estimateSize(spec);
    if (payloadSize > MAX_PAYLOAD_BYTES) {
        throw new Error(`Payload too large (${(payloadSize / 1024 / 1024).toFixed(2)}MB)`);
    }

    const parts: any[] = [];

    spec.input.images?.forEach(img => {
        if (!img.data) {
            throw new Error('Image data missing for transport');
        }
        parts.push({
            inlineData: {
                mimeType: img.mime,
                data: img.data.startsWith('data:') ? img.data.split(',')[1] : img.data,
            },
        });
    });

    if (spec.input.text) {
        parts.push({ text: spec.input.text });
    }

    const payload = {
        model: spec.model,
        contents: [{ role: 'user', parts }],
        generationConfig: spec.input.params || {},
    };

    return {
        model: spec.model,
        payload,
        signal,
        expected: spec.expected,
    };
}
