/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Orchestrator - Effects
 * 
 * Centralized side effects that handlers can trigger.
 * Handlers emit events, effects perform actual work.
 */

import type { AppEvent, OrchestratorContext, Snapshot } from './context';

// ============================================
// Snapshot Effects
// ============================================

/**
 * Events that should trigger snapshots
 */
const SNAPSHOT_TRIGGER_TYPES = [
    'DIRECTOR:STRATEGY_LOCKED',
    'DIRECTOR:MOODBOARD_COMPLETED',
    'STAGE:RENDER_COMPLETED',
    'HISTORY:SNAPSHOT_CREATED',
];

/**
 * Check if event should trigger a snapshot
 */
export function shouldSnapshot(event: AppEvent): boolean {
    const type = event.type || '';
    return SNAPSHOT_TRIGGER_TYPES.some(t => type.endsWith(t.split(':')[1]));
}

/**
 * Create and save a snapshot
 */
export async function createSnapshot(
    event: AppEvent,
    state: Record<string, unknown>,
    ctx: OrchestratorContext
): Promise<Snapshot | null> {
    const projectId = event.meta?.projectId || ctx.getProjectId();
    const toolId = event.meta?.toolId || ctx.getToolId();

    if (!projectId) {
        console.warn('[Effects] Cannot create snapshot without projectId');
        return null;
    }

    const snapshot: Snapshot = {
        id: crypto.randomUUID(),
        projectId,
        toolId: toolId || 'unknown',
        eventId: event.id,
        eventType: event.type,
        state,
        createdAt: Date.now(),
    };

    try {
        await ctx.repos.snapshots.save(snapshot);
        console.log(`[Effects] Snapshot saved: ${snapshot.id}`);
        return snapshot;
    } catch (error) {
        console.error('[Effects] Failed to save snapshot:', error);
        return null;
    }
}

/**
 * Restore from a snapshot
 */
export async function restoreSnapshot(
    snapshotId: string,
    ctx: OrchestratorContext
): Promise<Snapshot | null> {
    try {
        const snapshot = await ctx.repos.snapshots.get(snapshotId);
        if (!snapshot) {
            console.warn(`[Effects] Snapshot not found: ${snapshotId}`);
            return null;
        }
        return snapshot;
    } catch (error) {
        console.error('[Effects] Failed to restore snapshot:', error);
        return null;
    }
}

// ============================================
// Logging Effects
// ============================================

/**
 * Log an event for analytics/observability
 */
export function logEvent(event: AppEvent, extra?: Record<string, unknown>): void {
    // In production, send to analytics service
    if (import.meta.env?.PROD) {
        // TODO: Send to analytics
        console.log(JSON.stringify({
            type: event.type,
            ts: event.ts || event.timestamp,
            ...extra,
        }));
    }
}

/**
 * Log an error for monitoring
 */
export function logError(
    error: Error,
    event: AppEvent,
    ctx: OrchestratorContext
): void {
    console.error(`[Effects] Error processing ${event.type}:`, error);

    // In production, send to error tracking
    if (import.meta.env?.PROD) {
        // TODO: Send to Sentry/etc
    }
}

// ============================================
// State Persistence Effects
// ============================================

/**
 * Debounced save helper
 */
const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function debouncedSave(
    key: string,
    saveFn: () => Promise<void>,
    delayMs: number = 1000
): void {
    const existing = saveTimers.get(key);
    if (existing) {
        clearTimeout(existing);
    }

    saveTimers.set(key, setTimeout(async () => {
        try {
            await saveFn();
            saveTimers.delete(key);
        } catch (error) {
            console.error(`[Effects] Debounced save failed for ${key}:`, error);
        }
    }, delayMs));
}

// ============================================
// Notification Effects
// ============================================

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message?: string;
    duration?: number;
}

const notificationListeners: ((n: Notification) => void)[] = [];

export function onNotification(listener: (n: Notification) => void): () => void {
    notificationListeners.push(listener);
    return () => {
        const idx = notificationListeners.indexOf(listener);
        if (idx > -1) notificationListeners.splice(idx, 1);
    };
}

export function showNotification(notification: Omit<Notification, 'id'>): void {
    const n: Notification = {
        ...notification,
        id: crypto.randomUUID(),
    };

    notificationListeners.forEach(l => l(n));
}

export function showSuccess(title: string, message?: string): void {
    showNotification({ type: 'success', title, message });
}

export function showError(title: string, message?: string): void {
    showNotification({ type: 'error', title, message });
}
