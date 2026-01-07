
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * @deprecated This file is deprecated. Use the unified AI layer instead.
 * @see src/ai/index.ts for the new unified AI layer.
 */

import { GoogleGenAI } from "@google/genai";

// Configuration - Use process.env.API_KEY as strictly required
const GEMINI_API_KEY = process.env.API_KEY;

// Available Gemini 3 Models (2025)
export const GEMINI_MODELS = {
    FLASH: 'gemini-3-flash-preview',
    PRO: 'gemini-3-pro-preview',
    IMAGE: 'gemini-3-pro-image-preview',
} as const;

export type GeminiModel = typeof GEMINI_MODELS[keyof typeof GEMINI_MODELS];

export interface AIConfig {
    model?: GeminiModel;
    temperature?: number;
    maxOutputTokens?: number;
    systemPrompt?: string;
}

export interface ImageProcessingOptions {
    operation: 'upscale' | 'enhance' | 'generate' | 'edit';
    prompt: string;
    image?: string; 
    settings?: Record<string, any>;
}

export interface StreamingCallbacks {
    onToken?: (token: string) => void;
    onComplete?: (text: string) => void;
    onError?: (error: Error) => void;
}

/* Fix: Rewriting to use @google/genai directly to avoid Vercel AI SDK import issues */
export async function generateWithGemini(
    prompt: string,
    config: AIConfig = {}
): Promise<string> {
    const {
        model = GEMINI_MODELS.FLASH,
        temperature = 0.7,
        systemPrompt,
    } = config;

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || '' });
    const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
            systemInstruction: systemPrompt,
            temperature,
        }
    });

    return response.text || '';
}

/* Fix: Rewriting to use @google/genai directly to avoid Vercel AI SDK import issues */
export async function streamFromGemini(
    prompt: string,
    callbacks: StreamingCallbacks,
    config: AIConfig = {}
): Promise<void> {
    const {
        model = GEMINI_MODELS.FLASH,
        temperature = 0.7,
        systemPrompt,
    } = config;

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || '' });
    
    try {
        const response = await ai.models.generateContentStream({
            model,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                systemInstruction: systemPrompt,
                temperature,
            }
        });

        let fullText = '';
        for await (const chunk of response) {
            const token = chunk.text || '';
            fullText += token;
            callbacks.onToken?.(token);
        }
        callbacks.onComplete?.(fullText);
    } catch (error) {
        callbacks.onError?.(error as Error);
        throw error;
    }
}

/* Fix: Rewriting to use @google/genai directly to avoid Vercel AI SDK import issues */
export async function processImageWithGemini(
    options: ImageProcessingOptions,
    config: AIConfig = {}
): Promise<string> {
    const {
        model = GEMINI_MODELS.IMAGE,
        temperature = 0.7,
    } = config;

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || '' });
    const parts: any[] = [{ text: options.prompt }];

    if (options.image) {
        const base64Data = options.image.includes(',') ? options.image.split(',')[1] : options.image;
        const mimeType = options.image.match(/^data:(image\/[a-zA-Z+.-]+);base64,/)?.[1] || 'image/png';
        parts.unshift({
            inlineData: {
                mimeType,
                data: base64Data,
            },
        });
    }

    const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
            temperature,
        },
    });

    // Find image part in candidates
    for (const candidate of response.candidates || []) {
        for (const part of candidate.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }

    throw new Error('No image generated in response');
}

/* Fix: Rewriting to use @google/genai directly to avoid Vercel AI SDK import issues */
export async function analyzeImageWithGemini<T = any>(
    image: string,
    analysisPrompt: string,
    schema?: Record<string, any>
): Promise<T> {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY || '' });
    const base64Data = image.includes(',') ? image.split(',')[1] : image;
    const mimeType = image.match(/^data:(image\/[a-zA-Z+.-]+);base64,/)?.[1] || 'image/png';

    const response = await ai.models.generateContent({
        model: GEMINI_MODELS.FLASH,
        contents: {
            parts: [
                { text: analysisPrompt },
                { inlineData: { mimeType, data: base64Data } }
            ]
        },
        config: {
            temperature: 0.3,
        }
    });

    const text = response.text || '';

    if (schema) {
        try {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]) as T;
            }
        } catch (e) {
            console.warn('[AI] Failed to parse structured response:', e);
        }
    }

    return text as unknown as T;
}
