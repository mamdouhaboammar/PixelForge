/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * TanStack Query Configuration
 * Provides QueryClient and React Query hooks for AI operations
 * 
 * @see https://tanstack.com/query/latest
 */

import { QueryClient } from '@tanstack/react-query';

/**
 * Global QueryClient configuration optimized for AI/image processing
 */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // AI responses are generally not stale quickly
            staleTime: 5 * 60 * 1000, // 5 minutes

            // Cache AI results for a while (expensive operations)
            gcTime: 30 * 60 * 1000, // 30 minutes (previously cacheTime)

            // Don't refetch on window focus for AI operations
            refetchOnWindowFocus: false,

            // Retry logic for transient failures
            retry: (failureCount, error: any) => {
                // Don't retry on safety blocks or explicit refusals
                if (error?.message?.includes('Safety Block') ||
                    error?.message?.includes('Input Blocked') ||
                    error?.message?.includes('refused')) {
                    return false;
                }
                // Retry up to 3 times for transient errors
                return failureCount < 3;
            },

            // Exponential backoff
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        },
        mutations: {
            // Mutations (AI processing) should also retry on transient failures
            retry: (failureCount, error: any) => {
                if (error?.message?.includes('429') || error?.message?.includes('503')) {
                    return failureCount < 3;
                }
                return false;
            },
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        },
    },
});

/**
 * Query Keys Factory
 * Centralized query key management for cache invalidation
 */
export const queryKeys = {
    // Analysis queries (read operations)
    analysis: {
        all: ['analysis'] as const,
        quality: (imageHash: string) => ['analysis', 'quality', imageHash] as const,
        enhancement: (imageHash: string) => ['analysis', 'enhancement', imageHash] as const,
        style: (imageHash: string) => ['analysis', 'style', imageHash] as const,
    },

    // History queries
    history: {
        all: ['history'] as const,
        byTool: (toolId: string) => ['history', toolId] as const,
        item: (id: string) => ['history', 'item', id] as const,
    },

    // Session queries
    session: {
        all: ['session'] as const,
        current: () => ['session', 'current'] as const,
        byId: (id: string) => ['session', id] as const,
    },

    // Queue queries (for batch processing)
    queue: {
        all: ['queue'] as const,
        status: () => ['queue', 'status'] as const,
    },
};

/**
 * Helper to generate a simple hash for image-based cache keys
 * Uses first 100 chars of base64 for uniqueness without storing full image
 */
export const getImageHash = (base64: string): string => {
    if (!base64) return 'empty';
    // Use a portion of the base64 string as a pseudo-hash
    const cleaned = base64.replace(/^data:image\/[a-z]+;base64,/, '');
    return cleaned.substring(0, 50);
};
