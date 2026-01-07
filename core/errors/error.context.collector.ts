
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { TOOLS } from '../../constants';
import { eventBus } from '../EventBus';
import type { AppEvent } from '../EventTypes';
import { DEFAULT_EVENT_REPLAY, MAX_EVENT_REPLAY } from './error.constants';
import { redactSensitiveData } from './error.redactor';
import { EventSnapshot } from './error.types';

interface ErrorContextInput {
    route?: string;
    tool?: string;
    feature?: string;
    channels?: string[];
    lastEventsLimit?: number;
    context?: Record<string, unknown>;
}

interface ErrorContext {
    route: string;
    tool?: string;
    feature?: string;
    lastEvents: EventSnapshot[];
    redactions: number;
    browser: {
        userAgent?: string;
        language?: string;
        platform?: string;
        viewport?: string;
    };
    appVersion: string;
    build: string;
    lastAction?: string;
    context?: Record<string, unknown>;
}

const replayBuffer: EventSnapshot[] = [];
let replaySubscribed = false;

function deriveRoute(): string {
    if (typeof window === 'undefined') return 'unknown';
    const hash = window.location.hash?.replace(/^#/, '') || '/';
    return hash || '/';
}

function deriveToolFromRoute(route: string): string | undefined {
    const match = route.match(/\/tool\/([^/]+)/);
    if (!match?.[1]) return undefined;
    const toolId = match[1];
    const tool = TOOLS.find(t => t.id === toolId);
    return tool?.id;
}

function buildEventSnapshot(event: AppEvent): EventSnapshot {
    const { data, redactedKeysCount } = redactSensitiveData(event.payload);
    return {
        id: event.id,
        type: event.type,
        channel: (event as any).channel,
        ts: event.timestamp,
        source: event.source,
        payload: data,
        meta: event.meta,
        redactions: redactedKeysCount,
    };
}

function tapReplayBuffer(): void {
    if (replaySubscribed) return;
    replaySubscribed = true;

    eventBus.on('*', (event: AppEvent) => {
        const snapshot = buildEventSnapshot(event);
        replayBuffer.push(snapshot);
        if (replayBuffer.length > MAX_EVENT_REPLAY) {
            replayBuffer.shift();
        }
    });
}

// Start buffering immediately so we have history before the first error
tapReplayBuffer();

export function getRecentEvents(limit = DEFAULT_EVENT_REPLAY, channels?: string[]): EventSnapshot[] {
    tapReplayBuffer();
    const filtered = channels?.length
        ? replayBuffer.filter(e => e.channel && channels.includes(e.channel))
        : replayBuffer;
    return filtered.slice(-Math.min(limit, MAX_EVENT_REPLAY));
}

export function exportReplay(options?: { limit?: number; channels?: string[] }): string {
    const events = getRecentEvents(options?.limit, options?.channels);
    return JSON.stringify({
        exportedAt: new Date().toISOString(),
        limit: options?.limit ?? DEFAULT_EVENT_REPLAY,
        eventCount: events.length,
        events,
    }, null, 2);
}

export function collectErrorContext(input?: ErrorContextInput): ErrorContext {
    tapReplayBuffer();
    const route = input?.route || deriveRoute();
    const tool = input?.tool || deriveToolFromRoute(route);
    const events = getRecentEvents(input?.lastEventsLimit, input?.channels);
    const lastAction = events.length ? events[events.length - 1].type : undefined;

    const { data: contextData, redactedKeysCount: contextRedactions } = redactSensitiveData(input?.context || {});

    return {
        route,
        tool,
        feature: input?.feature || tool,
        lastEvents: events,
        redactions: events.reduce((acc, e) => acc + (e.redactions || 0), 0) + contextRedactions,
        browser: {
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
            language: typeof navigator !== 'undefined' ? navigator.language : undefined,
            platform: typeof navigator !== 'undefined' ? navigator.platform : undefined,
            viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : undefined,
        },
        /* Fix: Cast import.meta.env to any to fix missing VITE_APP_VERSION error */
        appVersion: ((import.meta as any).env?.VITE_APP_VERSION as string) || 'dev',
        build: (import.meta.env?.MODE as string) || 'development',
        lastAction,
        context: contextData,
    };
}
