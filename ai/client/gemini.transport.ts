/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { AiTransportRequest, AiTransportResponse } from './ai.types';

const PROXY_ENDPOINT = '/api/gemini';

export async function callGemini(request: AiTransportRequest, options: { timeoutMs?: number } = {}): Promise<AiTransportResponse> {
    const timeoutMs = options.timeoutMs ?? 45000;
    const started = Date.now();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    request.signal.addEventListener('abort', () => controller.abort(), { once: true });

    try {
        const response = await fetch(PROXY_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request.payload),
            signal: controller.signal,
        });

        const raw = await response.json().catch(() => null);

        return {
            status: response.status,
            raw,
            durationMs: Date.now() - started,
        };
    } catch (error) {
        if ((error as Error).name === 'AbortError') {
            throw new Error('Request timed out or aborted');
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
}
