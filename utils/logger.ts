/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 * 
 * PixelForge - Structured Logger
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
    level: LogLevel;
    namespace: string;
    message: string;
    data?: unknown;
    timestamp: string;
}

interface LoggerOptions {
    namespace: string;
    enabled?: boolean;
}

const isDev = typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.DEV
    : typeof process !== 'undefined' ? process.env.NODE_ENV !== 'production' : true;

const LOG_COLORS: Record<LogLevel, string> = {
    debug: '#888888',
    info: '#3b82f6',
    warn: '#f59e0b',
    error: '#ef4444',
};

const LOG_PREFIXES: Record<LogLevel, string> = {
    debug: '🔍',
    info: 'ℹ️',
    warn: '⚠️',
    error: '❌',
};

class Logger {
    private namespace: string;
    private enabled: boolean;

    constructor(options: LoggerOptions) {
        this.namespace = options.namespace;
        this.enabled = options.enabled ?? isDev;
    }

    private format(level: LogLevel, message: string, data?: unknown): void {
        if (!this.enabled) return;

        const timestamp = new Date().toISOString().split('T')[1].slice(0, 12);
        const prefix = LOG_PREFIXES[level];
        const color = LOG_COLORS[level];

        const formattedMessage = `${prefix} [${timestamp}] [${this.namespace}] ${message}`;

        switch (level) {
            case 'debug':
                console.debug(`%c${formattedMessage}`, `color: ${color}`, data ?? '');
                break;
            case 'info':
                console.info(`%c${formattedMessage}`, `color: ${color}`, data ?? '');
                break;
            case 'warn':
                console.warn(formattedMessage, data ?? '');
                break;
            case 'error':
                console.error(formattedMessage, data ?? '');
                break;
        }
    }

    debug(message: string, data?: unknown): void {
        this.format('debug', message, data);
    }

    info(message: string, data?: unknown): void {
        this.format('info', message, data);
    }

    warn(message: string, data?: unknown): void {
        this.format('warn', message, data);
    }

    error(message: string, data?: unknown): void {
        this.format('error', message, data);
    }

    child(subNamespace: string): Logger {
        return new Logger({
            namespace: `${this.namespace}:${subNamespace}`,
            enabled: this.enabled,
        });
    }

    setEnabled(enabled: boolean): void {
        this.enabled = enabled;
    }
}

export function createLogger(namespace: string): Logger {
    return new Logger({ namespace });
}

export const logger = {
    ai: createLogger('AI'),
    core: createLogger('Core'),
    ui: createLogger('UI'),
    director: createLogger('Director'),
    mockupsSpaces: createLogger('MockupsSpaces'),
    upscaler: createLogger('Upscaler'),
    enhancer: createLogger('Enhancer'),
    generator: createLogger('Generator'),
    reference: createLogger('Reference'),
    concepts: createLogger('Concepts'),
    mockup: createLogger('Mockup'),
    stage: createLogger('Stage'),
    db: createLogger('DB'),
    nav: createLogger('Nav'),
    storage: createLogger('Storage'),
};

export type { Logger, LogLevel, LogEntry };