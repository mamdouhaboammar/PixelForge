/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * useAI Hook - React hooks for Vercel AI SDK integration
 * 
 * Provides easy-to-use hooks for:
 * - Image generation/processing with loading states
 * - Streaming text responses
 * - Analysis with structured output
 */

import { useState, useCallback, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useUpscaleStore } from '../modules/upscaler/store/upscale.store';
import { useEnhanceStore } from '../modules/enhancer/store/enhance.store';
import { useGenerateStore } from '../modules/generator/store/generate.store';
import {
    streamFromGemini,
    processImageWithGemini,
    analyzeImageWithGemini,
    GEMINI_MODELS,
    type AIConfig,
    type ImageProcessingOptions
} from '../utils/ai';

/**
 * Hook for image generation/processing operations
 */
export function useImageGeneration() {
    const [streamingText, _setStreamingText] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const abortRef = useRef<AbortController | null>(null);

    const { setProcessing: setUpscaleLoading, setError: setUpscaleError, setResultImage: setUpscaleResult, settings: upscaleSettings } = useUpscaleStore();
    const { setProcessing: setEnhanceLoading, setError: setEnhanceError, setResultImage: setEnhanceResult, settings: enhanceSettings } = useEnhanceStore();
    const { setGenerating: setGenerateLoading, setError: setGenerateError, setResultImage: setGenerateResult, settings: generateSettings } = useGenerateStore();

    const setError = (error: string | null) => {
        setUpscaleError(error);
        setEnhanceError(error);
        setGenerateError(error);
    };

    const setGeneratedImage = (image: string) => {
        setUpscaleResult(image);
        setEnhanceResult(image);
        setGenerateResult(image);
    };

    const mutation = useMutation({
        mutationFn: async (options: ImageProcessingOptions) => {
            // Set loading on appropriate store
            if (options.operation === 'upscale') setUpscaleLoading(true);
            if (options.operation === 'enhance') setEnhanceLoading(true);
            if (options.operation === 'generate') setGenerateLoading(true);

            setError(null);

            try {
                const result = await processImageWithGemini(options);
                return result;
            } finally {
                if (options.operation === 'upscale') setUpscaleLoading(false);
                if (options.operation === 'enhance') setEnhanceLoading(false);
                if (options.operation === 'generate') setGenerateLoading(false);
            }
        },
        onSuccess: (result) => {
            setGeneratedImage(result);
        },
        onError: (error: Error) => {
            setError(error.message);
        },
    });

    const upscale = useCallback((image: string, customPrompt?: string) => {
        const prompt = customPrompt || `Upscale to ${upscaleSettings.scale} with sharpness: ${upscaleSettings.enhancements?.sharpness ?? 50}, denoise: ${upscaleSettings.enhancements?.denoise ?? 20}`;
        return mutation.mutateAsync({
            operation: 'upscale',
            prompt,
            image,
            settings: upscaleSettings,
        });
    }, [mutation, upscaleSettings]);

    const enhance = useCallback((image: string, customPrompt?: string) => {
        const prompt = customPrompt || `Enhance with preset: ${enhanceSettings.preset}, brightness: ${enhanceSettings.brightness}, contrast: ${enhanceSettings.contrast}`;
        return mutation.mutateAsync({
            operation: 'enhance',
            prompt,
            image,
            settings: enhanceSettings,
        });
    }, [mutation, enhanceSettings]);

    const generate = useCallback((prompt: string) => {
        return mutation.mutateAsync({
            operation: 'generate',
            prompt,
            settings: generateSettings,
        });
    }, [mutation, generateSettings]);

    const edit = useCallback((image: string, prompt: string) => {
        return mutation.mutateAsync({
            operation: 'edit',
            prompt,
            image,
        });
    }, [mutation]);

    const cancel = useCallback(() => {
        abortRef.current?.abort();
        abortRef.current = null;
        setIsStreaming(false);
    }, []);

    return {
        upscale,
        enhance,
        generate,
        edit,
        cancel,
        isLoading: mutation.isPending,
        error: mutation.error,
        streamingText,
        isStreaming,
    };
}

/**
 * Hook for streaming text generation
 */
export function useStreamingText() {
    const [text, setText] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const stream = useCallback(async (
        prompt: string,
        config?: AIConfig
    ) => {
        // Reset state
        setText('');
        setError(null);
        setIsStreaming(true);
        abortRef.current = new AbortController();

        try {
            await streamFromGemini(
                prompt,
                {
                    onToken: (token) => {
                        if (!abortRef.current?.signal.aborted) {
                            setText(prev => prev + token);
                        }
                    },
                    onComplete: (fullText) => {
                        setText(fullText);
                        setIsStreaming(false);
                    },
                    onError: (err) => {
                        setError(err);
                        setIsStreaming(false);
                    },
                },
                config
            );
        } catch (err) {
            setError(err as Error);
            setIsStreaming(false);
        }
    }, []);

    const cancel = useCallback(() => {
        abortRef.current?.abort();
        abortRef.current = null;
        setIsStreaming(false);
    }, []);

    const reset = useCallback(() => {
        setText('');
        setError(null);
        setIsStreaming(false);
    }, []);

    return {
        stream,
        text,
        isStreaming,
        error,
        cancel,
        reset,
    };
}

/**
 * Hook for image analysis with structured output
 */
export function useImageAnalysis<T = unknown>() {
    const [analysis, setAnalysis] = useState<T | null>(null);

    const mutation = useMutation({
        mutationFn: async ({
            image,
            prompt,
            schema,
        }: {
            image: string;
            prompt: string;
            schema?: Record<string, unknown>;
        }) => {
            return analyzeImageWithGemini<T>(image, prompt, schema);
        },
        onSuccess: (result) => {
            setAnalysis(result);
        },
    });

    const analyze = useCallback((
        image: string,
        prompt: string,
        schema?: Record<string, unknown>
    ) => {
        return mutation.mutateAsync({ image, prompt, schema });
    }, [mutation]);

    return {
        analyze,
        analysis,
        isAnalyzing: mutation.isPending,
        error: mutation.error,
        reset: () => setAnalysis(null),
    };
}

/**
 * Hook for quality analysis (used by Upscaler tool)
 */
export function useQualityAnalysis() {
    return useImageAnalysis<{
        resolution: { width: number; height: number };
        quality: number;
        artifacts: string[];
        recommendations: string[];
    }>();
}

/**
 * Hook for enhancement suggestions (used by Enhancer tool)
 */
export function useEnhancementAnalysis() {
    return useImageAnalysis<{
        brightness: number;
        contrast: number;
        saturation: number;
        sharpness: number;
        suggestions: string[];
    }>();
}

// Export models for convenience
export { GEMINI_MODELS };
