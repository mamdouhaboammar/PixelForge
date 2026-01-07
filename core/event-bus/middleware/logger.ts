/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Logger Middleware
 * 
 * Dev: Pretty colorful logs
 * Prod: Structured minimal logs
 */

import type { Middleware, AppEvent } from '../types';

const isDev = import.meta.env?.DEV ?? process.env.NODE_ENV !== 'production';

// Channel colors for dev mode
const channelColors: Record<string, string> = {
    APP: '#6366f1',      // Indigo
    NAV: '#8b5cf6',      // Violet
    STAGE: '#3b82f6',    // Blue
    DIRECTOR: '#ec4899', // Pink
    AI: '#10b981',       // Emerald
    DB: '#f59e0b',       // Amber
    HISTORY: '#06b6d4',  // Cyan
    UI: '#64748b',       // Slate
    SYSTEM: '#ef4444',   // Red
};

/**
 * Format event for dev console
 */
function formatDevLog(event: AppEvent): void {
    const color = channelColors[event.channel] || '#888';
    const typeShort = event.type.split(':').pop();

    console.groupCollapsed(
        `%c${event.channel}%c ${typeShort}`,
        `background: ${color}; color: white; padding: 2px 6px; border-radius: 3px; font-weight: 600;`,
        'color: inherit; font-weight: normal;'
    );
    console.log('Full type:', event.type);
    console.log('Correlation:', event.correlationId);
    console.log('Payload:', event.payload);
    if (event.meta) {
        console.log('Meta:', event.meta);
    }
    console.groupEnd();
}

/**
 * Format event for production
 */
function formatProdLog(event: AppEvent): void {
    // Structured minimal log for production monitoring
    console.log(JSON.stringify({
        t: event.type,
        ch: event.channel,
        cid: event.correlationId?.slice(0, 12),
        ts: event.ts,
    }));
}

/**
 * Logger Middleware
 * Logs all events with dev/prod formatting
 */
export const loggerMiddleware: Middleware = (event, next, ctx) => {
    if (isDev) {
        formatDevLog(event);
    } else {
        formatProdLog(event);
    }

    return next();
};

/**
 * Create logger with custom filter
 */
export function createLogger(options: {
    filter?: (event: AppEvent) => boolean;
    enabled?: boolean;
}): Middleware {
    return (event, next, ctx) => {
        const { filter, enabled = true } = options;

        if (!enabled) {
            return next();
        }

        if (filter && !filter(event)) {
            return next();
        }

        if (isDev) {
            formatDevLog(event);
        } else {
            formatProdLog(event);
        }

        return next();
    };
}

export default loggerMiddleware;
