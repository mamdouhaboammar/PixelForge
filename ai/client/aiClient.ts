/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { eventBus } from '../../core/EventBus';
import { EVENTS } from '../../core/EventTypes';
import { normalizeAiError } from '../errors/aiError.normalizer';
import { reportAiError } from '../errors/aiError.reporter';
import type { AiErrorReport } from '../errors/aiError.types';
import { getSchemaById } from '../schemas/registry';
import type { AiResult, AiRunSpec, SchemaLookup } from './ai.types';
import { buildTransportRequest } from './request.builder';
import { callGemini } from './gemini.transport';
import { ModelRouter } from './ModelRouter';
import { RateLimiter, type RateLimiterOptions } from './RateLimiter';
import { normalizeResponse } from './response.normalizer';
import { RetryPolicy, type RetryPolicyOptions } from './RetryPolicy';

export interface AiClientOptions {
    retry?: RetryPolicyOptions;
    rateLimit?: RateLimiterOptions;
    schemaLookup?: SchemaLookup;
    defaultTimeoutMs?: number;
}

export interface RunOptions {
    signal?: AbortSignal;
    jobId?: string;
    promptVersion?: string;
    timeoutMs?: number;
}

class AiClient {
    private retryPolicy: RetryPolicy;
    private rateLimiter: RateLimiter;
    private schemaLookup?: SchemaLookup;
    private defaultTimeoutMs: number;

    constructor(options: AiClientOptions = {}) {
        this.retryPolicy = new RetryPolicy(options.retry);
        this.rateLimiter = new RateLimiter(
            options.rateLimit || {
                global: { maxRequests: 8, windowMs: 60000 },
                perTool: { maxRequests: 3, windowMs: 15000 },
            },
        );
        this.schemaLookup = options.schemaLookup ?? getSchemaById;
        this.defaultTimeoutMs = options.defaultTimeoutMs ?? 40000;
    }

    async run<T = any>(spec: AiRunSpec, options: RunOptions = {}): Promise<AiResult<T>> {
        const controller = new AbortController();
        if (options.signal?.aborted) {
            return this.failFromError<T>(spec, new Error('Request aborted'), options);
        }
        options.signal?.addEventListener('abort', () => controller.abort(), { once: true });

        // Preflight validation
        try {
            if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                throw new Error('Offline');
            }
            if (!ModelRouter.isSupported(spec.model)) {
                throw new Error(`Unsupported model ${spec.model}`);
            }
        } catch (error) {
            return this.failFromError<T>(spec, error as Error, options);
        }

        eventBus.emit({
            type: EVENTS.AI_REQUESTED,
            source: 'aiClient',
            payload: { spec },
            meta: { correlationId: spec.correlationId },
        });

        try {
            await this.rateLimiter.acquire(spec.toolId);

            const transportRequest = buildTransportRequest(spec, controller.signal);

            eventBus.emit({
                type: EVENTS.AI_STARTED,
                source: 'aiClient',
                payload: { spec },
                meta: { correlationId: spec.correlationId },
            });

            const { result: response, attempts } = await this.retryPolicy.run(
                async () => {
                    const resp = await callGemini(transportRequest, { timeoutMs: options.timeoutMs ?? this.defaultTimeoutMs });
                    if (resp.status >= 400) {
                        throw Object.assign(new Error(`Transport failure ${resp.status}`), { status: resp.status, body: resp.raw });
                    }
                    return resp;
                },
                {
                    signal: controller.signal,
                    onRetry: (attempt, delay, error) => {
                        eventBus.emit({
                            type: EVENTS.AI_RETRY,
                            source: 'aiClient',
                            payload: { attempt, delay, error: (error as Error).message, spec },
                            meta: { correlationId: spec.correlationId },
                        });
                    },
                },
            );

            const data = normalizeResponse<T>(response!, spec.expected, { schemaLookup: this.schemaLookup });

            eventBus.emit({
                type: EVENTS.AI_COMPLETED,
                source: 'aiClient',
                payload: { spec, durationMs: response?.durationMs, retryCount: attempts },
                meta: { correlationId: spec.correlationId },
            });

            return {
                ok: true,
                data,
                meta: {
                    model: spec.model,
                    durationMs: response?.durationMs ?? 0,
                    retryCount: attempts,
                    correlationId: spec.correlationId,
                },
            };
        } catch (error) {
            return this.failFromError<T>(spec, error as Error, options);
        }
    }

    private async failFromError<T>(spec: AiRunSpec, error: Error, options: RunOptions): Promise<AiResult<T>> {
        const normalized = normalizeAiError({
            error,
            status: (error as any)?.status,
            responseBody: (error as any)?.body,
            isAbort: error.name === 'AbortError',
        });

        const report = await reportAiError(normalized, {
            spec,
            expected: spec.expected,
            input: spec.input,
            correlationId: spec.correlationId,
            jobId: options.jobId,
            promptVersion: options.promptVersion,
            responseStatus: (error as any)?.status,
            responseBody: (error as any)?.body,
        });

        eventBus.emit({
            type: EVENTS.AI_FAILED,
            source: 'aiClient',
            payload: { spec, error: report },
            meta: { correlationId: spec.correlationId, isError: true, errorMessage: normalized.message },
        });

        return { ok: false, error: report as AiErrorReport };
    }
}

export const aiClient = new AiClient();
