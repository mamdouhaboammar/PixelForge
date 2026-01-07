/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Unified Gemini Client
 * 
 * Single source of truth for all AI calls in PixelForge Studio.
 * Compliant with @google/genai guidelines.
 * 
 * @module src/ai/client/GeminiClient
 */

import { GoogleGenAI } from "@google/genai";
import { z } from 'zod';
import { ModelRouter, TaskType, GeminiModels } from './ModelRouter';
import { RetryPolicy } from './RetryPolicy';
import { RateLimiter } from './RateLimiter';
import {
    createTrace,
    traceStep,
    traceSuccess,
    traceError,
    normalizeError,
    type NormalizedError,
} from '../observability';

// ============================================
// Types
// ============================================

export interface AICallResult<T = string> {
    success: boolean;
    data?: T;
    text?: string;
    error?: string;
    errorCode?: string;
    durationMs: number;
    modelUsed: string;
    retryCount: number;
    /** Trace ID for debugging */
    traceId?: string;
    /** Normalized error details */
    normalizedError?: NormalizedError;
}

export interface AICallOptions<TSchema extends z.ZodSchema = z.ZodSchema> {
    /** Task type for model routing */
    task: TaskType;
    /** The prompt to send */
    prompt: string;
    /** Optional input image (base64) */
    image?: string;
    /** Optional Zod schema for response validation */
    schema?: TSchema;
    /** Temperature (0-1) */
    temperature?: number;
    /** Maximum retries */
    maxRetries?: number;
    /** System prompt override */
    systemPrompt?: string;
    /** Tool ID for model override lookup */
    toolId?: string;
    /** Progress callback for long operations */
    onProgress?: (progress: number, message: string) => void;
    /** Abort signal for cancellation */
    signal?: AbortSignal;
    /** Image configuration for Image Generation/Editing models */
    imageSize?: "1K" | "2K" | "4K";
    aspectRatio?: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
}

export interface StreamingCallbacks {
    onToken?: (token: string) => void;
    onComplete?: (text: string) => void;
    onError?: (error: Error) => void;
}

// ============================================
// GeminiClient Class
// ============================================

class GeminiClientClass {
    private rateLimiter: RateLimiter;
    private retryPolicy: RetryPolicy;

    constructor() {
        this.rateLimiter = new RateLimiter({ global: { maxRequests: 10, windowMs: 60000 } });
        // Robust defaults for AI models which are flaky/rate-limited often
        // 5 retries with 2s base delay allows covering ~60s of downtime/rate limiting
        this.retryPolicy = new RetryPolicy({ maxRetries: 5, baseDelayMs: 2000, maxDelayMs: 60000 });
    }

    /**
     * Get API key exclusively from process.env.API_KEY as per guidelines
     */
    private getApiKey(): string {
        return process.env.API_KEY || '';
    }

    /**
     * Main entry point for text generation tasks
     */
    async generateText<T = string>(
        options: AICallOptions<z.ZodSchema<T>>
    ): Promise<AICallResult<T>> {
        const startTime = Date.now();
        const modelName = ModelRouter.getModelForTool(options.toolId || 'default', options.task);
        let retryCount = 0;

        const operation = async (): Promise<AICallResult<T>> => {
            await this.rateLimiter.acquire('gemini');

            const ai = new GoogleGenAI({ apiKey: this.getApiKey() });
            
            const contents = [];
            if (options.image) {
                const base64Data = options.image.includes(',') ? options.image.split(',')[1] : options.image;
                contents.push({
                    parts: [
                        { text: options.prompt },
                        { inlineData: { mimeType: this.getMimeType(options.image), data: base64Data } }
                    ]
                });
            } else {
                contents.push({ parts: [{ text: options.prompt }] });
            }

            const response = await ai.models.generateContent({
                model: modelName,
                contents: contents,
                config: {
                    systemInstruction: options.systemPrompt,
                    temperature: options.temperature ?? 0.7,
                }
            });

            const text = response.text || '';
            let data: T;
            
            if (options.schema) {
                const parsed = this.parseJsonResponse(text);
                const validated = options.schema.safeParse(parsed);
                if (!validated.success) {
                    throw new Error(`Schema validation failed: ${validated.error.message}`);
                }
                data = validated.data;
            } else {
                data = text as unknown as T;
            }

            return {
                success: true,
                data,
                text,
                durationMs: Date.now() - startTime,
                modelUsed: modelName,
                retryCount,
            };
        };

        try {
            const { result } = await this.retryPolicy.run(operation, {
                onRetry: (attempt) => {
                    retryCount = attempt;
                    options.onProgress?.(0, `Retrying... (attempt ${attempt})`);
                },
                signal: options.signal,
            });
            return result!;
        } catch (error) {
            return {
                success: false,
                error: this.getUserFriendlyError(error as Error),
                errorCode: 'API_ERROR',
                durationMs: Date.now() - startTime,
                modelUsed: modelName,
                retryCount,
            };
        }
    }

    /**
     * Generate or edit images
     */
    async generateImage(
        options: AICallOptions
    ): Promise<AICallResult<string>> {
        const startTime = Date.now();
        const modelName = GeminiModels.IMAGE;
        let retryCount = 0;

        const traceId = createTrace(
            options.image ? 'image-edit' : 'image-generate',
            options.toolId || 'unknown'
        );

        const operation = async (): Promise<AICallResult<string>> => {
            await this.rateLimiter.acquire('gemini-image');

            const ai = new GoogleGenAI({ apiKey: this.getApiKey() });
            const parts: any[] = [];

            if (options.image) {
                const base64Data = options.image.includes(',') ? options.image.split(',')[1] : options.image;
                parts.push({ inlineData: { mimeType: this.getMimeType(options.image), data: base64Data } });
            }
            parts.push({ text: options.prompt });

            const response = await ai.models.generateContent({
                model: modelName,
                contents: { parts },
                config: {
                    systemInstruction: options.systemPrompt,
                    temperature: options.temperature ?? 0.7,
                    imageConfig: {
                        imageSize: options.imageSize || "1K",
                        aspectRatio: options.aspectRatio || "1:1"
                    }
                }
            });

            // Find image part in candidates
            let imageUrl = '';
            let text = '';
            for (const candidate of response.candidates || []) {
                for (const part of candidate.content?.parts || []) {
                    if (part.inlineData) {
                        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                    } else if (part.text) {
                        text += part.text;
                    }
                }
                if (imageUrl) break;
            }

            if (!imageUrl) {
                throw new Error('No image generated in response');
            }

            traceSuccess(traceId, 'Image generated');

            return {
                success: true,
                data: imageUrl,
                text,
                durationMs: Date.now() - startTime,
                modelUsed: modelName,
                retryCount,
                traceId,
            };
        };

        try {
            const { result } = await this.retryPolicy.run(operation, {
                onRetry: (attempt) => {
                    retryCount = attempt;
                    options.onProgress?.(0, `Retrying image... (attempt ${attempt})`);
                },
                signal: options.signal,
            });
            return result!;
        } catch (error) {
            const normalized = normalizeError(error);
            traceError(traceId, normalized);
            return {
                success: false,
                error: normalized.message,
                errorCode: normalized.code,
                durationMs: Date.now() - startTime,
                modelUsed: modelName,
                retryCount,
                traceId,
                normalizedError: normalized,
            };
        }
    }

    private parseJsonResponse(text: string): unknown {
        try {
            return JSON.parse(text);
        } catch {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                try {
                    return JSON.parse(jsonMatch[0]);
                } catch {
                    return text;
                }
            }
        }
        return text;
    }

    private getMimeType(data: string): string {
        const match = data.match(/^data:(image\/[a-zA-Z+.-]+);base64,/);
        return match ? match[1] : 'image/png';
    }

    private getUserFriendlyError(error: Error): string {
        const message = error.message.toLowerCase();
        if (message.includes('rate') || message.includes('429')) return 'Too many requests. Please wait.';
        if (message.includes('safety') || message.includes('blocked')) return 'Content blocked by safety filters.';
        return 'Something went wrong. Please try again.';
    }
}

export const geminiClient = new GeminiClientClass();