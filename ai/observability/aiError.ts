/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * (c) OpenOps Studio
 * AI Error Normalization
 * 
 * Converts raw errors into structured, actionable error objects.
 * Provides consistent error codes and user-friendly messages.
 */

import type { NormalizedError } from './aiTrace';

// ============================================
// Error Codes
// ============================================

export const ERROR_CODES = {
    // Configuration Errors (E001-E099)
    NO_API_KEY: 'UPSCALE_E_001_NO_API_KEY',
    INVALID_API_KEY: 'UPSCALE_E_002_INVALID_KEY',

    // Network Errors (E100-E199)
    NETWORK_ERROR: 'UPSCALE_E_100_NETWORK',
    TIMEOUT: 'UPSCALE_E_101_TIMEOUT',
    CORS_ERROR: 'UPSCALE_E_102_CORS',

    // Rate Limiting (E200-E299)
    RATE_LIMITED: 'UPSCALE_E_200_RATE_LIMIT',
    QUOTA_EXCEEDED: 'UPSCALE_E_201_QUOTA',

    // Content/Safety (E300-E399)
    SAFETY_BLOCKED: 'UPSCALE_E_300_SAFETY',
    CONTENT_REJECTED: 'UPSCALE_E_301_REJECTED',
    INPUT_TOO_LARGE: 'UPSCALE_E_302_TOO_LARGE',
    INVALID_IMAGE: 'UPSCALE_E_303_INVALID_IMAGE',

    // API Response Errors (E400-E499)
    API_ERROR: 'UPSCALE_E_400_API',
    MALFORMED_RESPONSE: 'UPSCALE_E_401_MALFORMED',
    NO_IMAGE_IN_RESPONSE: 'UPSCALE_E_402_NO_IMAGE',

    // Client Errors (E500-E599)
    VALIDATION_ERROR: 'UPSCALE_E_500_VALIDATION',
    ABORTED: 'UPSCALE_E_501_ABORTED',

    // Unknown (E999)
    UNKNOWN: 'UPSCALE_E_999_UNKNOWN',
} as const;

type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];

// ============================================
// Error Detection Patterns
// ============================================

interface ErrorPattern {
    test: (message: string) => boolean;
    code: ErrorCode;
    userMessage: string;
    hint: string;
    retryable: boolean;
}

const ERROR_PATTERNS: ErrorPattern[] = [
    // API Key
    {
        test: (msg) => msg.includes('api key') || msg.includes('VITE_GEMINI_API_KEY'),
        code: ERROR_CODES.NO_API_KEY,
        userMessage: 'API configuration error. The AI service is not properly configured.',
        hint: 'Ensure VITE_GEMINI_API_KEY is set in your environment variables.',
        retryable: false,
    },
    {
        test: (msg) => msg.includes('invalid api key') || msg.includes('401'),
        code: ERROR_CODES.INVALID_API_KEY,
        userMessage: 'Invalid API key. Please check your configuration.',
        hint: 'Verify your Gemini API key is correct and not expired.',
        retryable: false,
    },

    // Network
    {
        test: (msg) => msg.includes('fetch') || msg.includes('network') || msg.includes('failed to fetch'),
        code: ERROR_CODES.NETWORK_ERROR,
        userMessage: 'Network error. Check your internet connection.',
        hint: 'Ensure you have a stable internet connection and try again.',
        retryable: true,
    },
    {
        test: (msg) => msg.includes('timeout') || msg.includes('timed out'),
        code: ERROR_CODES.TIMEOUT,
        userMessage: 'Request timed out. The server took too long to respond.',
        hint: 'Try uploading a smaller image or wait a moment and try again.',
        retryable: true,
    },
    {
        test: (msg) => msg.includes('cors'),
        code: ERROR_CODES.CORS_ERROR,
        userMessage: 'Cross-origin request blocked.',
        hint: 'This may be a browser security issue. Try refreshing the page.',
        retryable: false,
    },

    // Rate Limiting
    {
        test: (msg) => msg.includes('rate') || msg.includes('429') || msg.includes('too many'),
        code: ERROR_CODES.RATE_LIMITED,
        userMessage: 'Too many requests. Please wait a moment.',
        hint: 'Wait 30-60 seconds before trying again.',
        retryable: true,
    },
    {
        test: (msg) => msg.includes('quota'),
        code: ERROR_CODES.QUOTA_EXCEEDED,
        userMessage: 'API quota exceeded for today.',
        hint: 'Your daily usage limit has been reached. Try again tomorrow or upgrade your plan.',
        retryable: false,
    },

    // Content/Safety
    {
        test: (msg) => msg.includes('safety') || msg.includes('blocked'),
        code: ERROR_CODES.SAFETY_BLOCKED,
        userMessage: 'Content blocked by safety filters.',
        hint: 'The image may contain content that triggers safety filters. Try a different image.',
        retryable: false,
    },
    {
        test: (msg) => msg.includes('refused') || msg.includes('rejected'),
        code: ERROR_CODES.CONTENT_REJECTED,
        userMessage: 'AI could not process this content.',
        hint: 'Try a different image or prompt.',
        retryable: false,
    },
    {
        test: (msg) => msg.includes('too large') || msg.includes('size'),
        code: ERROR_CODES.INPUT_TOO_LARGE,
        userMessage: 'Image is too large to process.',
        hint: 'Resize your image to under 4MB and try again.',
        retryable: false,
    },

    // API Response
    {
        test: (msg) => msg.includes('api error') || msg.includes('500') || msg.includes('503'),
        code: ERROR_CODES.API_ERROR,
        userMessage: 'AI service error. This is temporary.',
        hint: 'The AI service is experiencing issues. Wait a moment and try again.',
        retryable: true,
    },
    {
        test: (msg) => msg.includes('no image') || msg.includes('no image generated'),
        code: ERROR_CODES.NO_IMAGE_IN_RESPONSE,
        userMessage: 'AI did not generate an image.',
        hint: 'Try adjusting your settings or using a different source image.',
        retryable: true,
    },

    // Client
    {
        test: (msg) => msg.includes('abort') || msg.includes('cancelled'),
        code: ERROR_CODES.ABORTED,
        userMessage: 'Operation cancelled.',
        hint: 'You cancelled the operation.',
        retryable: true,
    },
    {
        test: (msg) => msg.includes('schema') || msg.includes('validation'),
        code: ERROR_CODES.VALIDATION_ERROR,
        userMessage: 'Invalid response format.',
        hint: 'The AI response was malformed. This is rare; please try again.',
        retryable: true,
    },
];

// ============================================
// Public API
// ============================================

/**
 * Normalize any error into a structured error object
 */
export function normalize(
    error: unknown,
    context?: {
        endpoint?: string;
        model?: string;
        elapsedMs?: number;
        status?: number;
    }
): NormalizedError {
    // Extract raw error message
    let rawMessage = 'Unknown error';
    let stack = '';

    if (error instanceof Error) {
        rawMessage = error.message;
        stack = error.stack || '';
    } else if (typeof error === 'string') {
        rawMessage = error;
    } else if (error && typeof error === 'object' && 'message' in error) {
        rawMessage = String((error as { message: unknown }).message);
    }

    const lowerMessage = rawMessage.toLowerCase();

    // Find matching pattern
    const pattern = ERROR_PATTERNS.find(p => p.test(lowerMessage));

    if (pattern) {
        return {
            code: pattern.code,
            message: pattern.userMessage,
            technical: `${rawMessage}\n\n${stack}`.trim(),
            hint: pattern.hint,
            retryable: pattern.retryable,
            ...context,
        };
    }

    // Default to unknown error
    return {
        code: ERROR_CODES.UNKNOWN,
        message: 'Something went wrong. Please try again.',
        technical: `${rawMessage}\n\n${stack}`.trim(),
        hint: 'If this persists, try refreshing the page or checking your internet connection.',
        retryable: true,
        ...context,
    };
}

/**
 * Create a quick error for known conditions
 */
export function createError(
    code: ErrorCode,
    technicalDetails?: string
): NormalizedError {
    // Find pattern for this code
    const pattern = ERROR_PATTERNS.find(p => p.code === code);

    if (pattern) {
        return {
            code,
            message: pattern.userMessage,
            technical: technicalDetails || '',
            hint: pattern.hint,
            retryable: pattern.retryable,
        };
    }

    return {
        code,
        message: 'An error occurred.',
        technical: technicalDetails || '',
        hint: 'Please try again.',
        retryable: true,
    };
}

/**
 * Check if an error is retryable
 */
export function isRetryable(error: NormalizedError): boolean {
    return error.retryable;
}

/**
 * Get a short summary for logging
 */
export function getSummary(error: NormalizedError): string {
    return `[${error.code}] ${error.message}`;
}
