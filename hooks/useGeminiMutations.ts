/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Gemini AI Mutation Hooks
 * TanStack Query mutations for AI operations
 * 
 * These hooks replace the complex Orchestrator → EventBus pattern with
 * direct, type-safe mutations that integrate with React Query's cache.
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys, getImageHash } from '../store/queryClient';
import { getClient, cleanBase64, getMimeType, PERMISSIVE_SAFETY_SETTINGS, validateGeminiResponse, runGeminiRequest } from '../utils/gemini';
import { useUpscaleStore } from '../modules/upscaler/store/upscale.store';
import { useEnhanceStore, EnhanceSettings } from '../modules/enhancer/store/enhance.store';
import { useGenerateStore } from '../modules/generator/store/generate.store';
import { UpscaleSettings, GenerateSettings } from '../types';

// ============================================
// UPSCALE MUTATION
// ============================================

interface UpscaleParams {
    image: string;
    settings: UpscaleSettings;
}

export const useUpscaleMutation = () => {
    const queryClient = useQueryClient();
    const { setProcessing, setError, setResultImage } = useUpscaleStore();

    return useMutation({
        mutationFn: async ({ image, settings }: UpscaleParams): Promise<string> => {
            const client = getClient();
            const cleanedImage = cleanBase64(image);
            const mimeType = getMimeType(image);

            const scalePrompt = settings.scale === '4x'
                ? 'Upscale this image to 4x resolution with maximum detail preservation.'
                : 'Upscale this image to 2x resolution while maintaining sharpness.';

            const enhanceNote = settings.enhancements?.texture > 50
                ? ' Enhance fine details and textures.'
                : '';

            const denoiseNote = settings.enhancements?.denoise > 0
                ? ` Apply subtle denoising (level: ${settings.enhancements.denoise}).`
                : '';

            const prompt = `${scalePrompt}${enhanceNote}${denoiseNote} Return only the upscaled image.`;

            return runGeminiRequest(async () => {
                const response = await client.models.generateContent({
                    model: 'gemini-2.0-flash-exp',
                    contents: [{
                        role: 'user',
                        parts: [
                            { text: prompt },
                            { inlineData: { mimeType, data: cleanedImage } }
                        ]
                    }],
                    config: {
                        responseModalities: ['image', 'text'],
                        safetySettings: PERMISSIVE_SAFETY_SETTINGS,
                    }
                });

                const candidate = validateGeminiResponse(response);
                const imagePart = candidate.content?.parts?.find((p: any) => p.inlineData);

                if (!imagePart?.inlineData?.data) {
                    throw new Error('No image returned from upscale operation');
                }

                const resultMime = imagePart.inlineData.mimeType || 'image/png';
                return `data:${resultMime};base64,${imagePart.inlineData.data}`;
            });
        },

        onMutate: () => {
            setProcessing(true);
        },

        onSuccess: (result) => {
            setResultImage(result);
            setProcessing(false);
        },

        onError: (error: Error) => {
            setError(error.message || 'Upscale failed');
        },
    });
};

// ============================================
// ENHANCE MUTATION
// ============================================

interface EnhanceParams {
    image: string;
    settings: EnhanceSettings;
}

export const useEnhanceMutation = () => {
    const { setProcessing, setError, setResultImage } = useEnhanceStore();

    return useMutation({
        mutationFn: async ({ image, settings }: EnhanceParams): Promise<string> => {
            const client = getClient();
            const cleanedImage = cleanBase64(image);
            const mimeType = getMimeType(image);

            const adjustments: string[] = [];
            if (settings.brightness !== 0) adjustments.push(`brightness ${settings.brightness > 0 ? '+' : ''}${settings.brightness}%`);
            if (settings.contrast !== 0) adjustments.push(`contrast ${settings.contrast > 0 ? '+' : ''}${settings.contrast}%`);
            if (settings.saturation !== 0) adjustments.push(`saturation ${settings.saturation > 0 ? '+' : ''}${settings.saturation}%`);
            if (settings.sharpness !== 0) adjustments.push(`sharpness ${settings.sharpness > 0 ? '+' : ''}${settings.sharpness}%`);

            const adjustmentStr = adjustments.length > 0
                ? `Apply these adjustments: ${adjustments.join(', ')}.`
                : '';

            const presetStr = settings.preset !== 'auto'
                ? `Optimize for ${settings.preset} photography.`
                : 'Auto-detect and optimize the image.';

            const prompt = `Enhance this image professionally. ${presetStr} ${adjustmentStr} Return only the enhanced image.`;

            return runGeminiRequest(async () => {
                const response = await client.models.generateContent({
                    model: 'gemini-2.0-flash-exp',
                    contents: [{
                        role: 'user',
                        parts: [
                            { text: prompt },
                            { inlineData: { mimeType, data: cleanedImage } }
                        ]
                    }],
                    config: {
                        responseModalities: ['image', 'text'],
                        safetySettings: PERMISSIVE_SAFETY_SETTINGS,
                    }
                });

                const candidate = validateGeminiResponse(response);
                const imagePart = candidate.content?.parts?.find((p: any) => p.inlineData);

                if (!imagePart?.inlineData?.data) {
                    throw new Error('No image returned from enhance operation');
                }

                const resultMime = imagePart.inlineData.mimeType || 'image/png';
                return `data:${resultMime};base64,${imagePart.inlineData.data}`;
            });
        },

        onMutate: () => {
            setProcessing(true);
        },

        onSuccess: (result) => {
            setResultImage(result);
            setProcessing(false);
        },

        onError: (error: Error) => {
            setError(error.message || 'Enhancement failed');
        },
    });
};

// ============================================
// GENERATE MUTATION
// ============================================

export const useGenerateMutation = () => {
    const { setGenerating, setError, setResultImage, addVariation } = useGenerateStore();

    return useMutation({
        mutationFn: async (settings: GenerateSettings): Promise<string> => {
            const client = getClient();

            if (!settings.prompt?.trim()) {
                throw new Error('Prompt is required');
            }

            const styleNote = settings.stylePreset && settings.stylePreset !== 'none' ? `Style: ${settings.stylePreset}.` : '';
            const aspectNote = `Aspect ratio: ${settings.aspectRatio}.`;

            const prompt = `Generate a high-quality image: ${settings.prompt}. ${styleNote} ${aspectNote}`;

            return runGeminiRequest(async () => {
                const response = await client.models.generateContent({
                    model: 'gemini-2.0-flash-exp',
                    contents: [{ role: 'user', parts: [{ text: prompt }] }],
                    config: {
                        responseModalities: ['image', 'text'],
                        safetySettings: PERMISSIVE_SAFETY_SETTINGS,
                    }
                });

                const candidate = validateGeminiResponse(response);
                const imagePart = candidate.content?.parts?.find((p: any) => p.inlineData);

                if (!imagePart?.inlineData?.data) {
                    throw new Error('No image generated');
                }

                const resultMime = imagePart.inlineData.mimeType || 'image/png';
                return `data:${resultMime};base64,${imagePart.inlineData.data}`;
            });
        },

        onMutate: () => {
            setGenerating(true);
        },

        onSuccess: (result) => {
            setResultImage(result);
            addVariation(result);
            setGenerating(false);
        },

        onError: (error: Error) => {
            setError(error.message || 'Generation failed');
        },
    });
};

// ============================================
// ANALYSIS QUERY (Read operation - uses useQuery pattern)
// ============================================

interface AnalysisResult {
    qualityScore: number;
    issues: string[];
    recommendations: string[];
}

export const useAnalyzeQuality = () => {
    return useMutation({
        mutationFn: async (image: string): Promise<AnalysisResult> => {
            const client = getClient();
            const cleanedImage = cleanBase64(image);
            const mimeType = getMimeType(image);

            const prompt = `Analyze this image's quality. Return ONLY valid JSON:
{
  "qualityScore": 0-100,
  "issues": ["issue1", "issue2"],
  "recommendations": ["rec1", "rec2"]
}`;

            return runGeminiRequest(async () => {
                const response = await client.models.generateContent({
                    model: 'gemini-2.0-flash-exp',
                    contents: [{
                        role: 'user',
                        parts: [
                            { text: prompt },
                            { inlineData: { mimeType, data: cleanedImage } }
                        ]
                    }],
                });

                const text = response.text || '';
                const jsonMatch = text.match(/\{[\s\S]*\}/);

                if (jsonMatch) {
                    return JSON.parse(jsonMatch[0]) as AnalysisResult;
                }

                // Fallback
                return { qualityScore: 70, issues: [], recommendations: [] };
            });
        },
    });
};
