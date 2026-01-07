/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Orchestrator - Main Orchestrator
 * 
 * The central event processing hub.
 * - Receives events from the bus
 * - Runs guards
 * - Dispatches to handlers
 * - Triggers effects (snapshots)
 */

import { eventBus } from '../EventBus';
import type { AppEvent as LegacyAppEvent } from '../EventTypes';
import { router } from './router';
import { runGuards } from './guards';
import { createContext, setCurrentEvent, type OrchestratorContext, type SnapshotRepository } from './context';
import { shouldSnapshot, createSnapshot, logError } from './effects';

// Re-export types from event-bus for other modules
export type { AppEvent, EventChannel, EventMeta } from '../event-bus/types';
import type { AppEvent, EventChannel } from '../event-bus/types';
import { SystemEventTypes } from '../event-bus/types';

// ============================================
// Orchestrator Class
// ============================================
class Orchestrator {
    private context: OrchestratorContext | null = null;
    private initialized = false;
    private unsubscribe: (() => void) | null = null;

    /**
     * Initialize the orchestrator
     */
    initialize(repos: { snapshots: SnapshotRepository }): void {
        if (this.initialized) {
            console.warn('[Orchestrator] Already initialized');
            return;
        }

        // Create context with emit function
        const emit = <TType extends string, TPayload>(
            type: TType,
            channel: EventChannel,
            payload: TPayload,
            correlationId?: string
        ) => {
            eventBus.emit({
                type,
                source: 'orchestrator',
                payload,
                meta: { correlationId },
            });
        };

        this.context = createContext(emit, repos);

        // Subscribe to all events using legacy bus wildcard
        this.unsubscribe = eventBus.on('*', (event: LegacyAppEvent) => {
            this.handleEvent(event as unknown as AppEvent);
        });

        this.initialized = true;
        console.log('[Orchestrator] Initialized');
    }

    /**
     * Handle an incoming event
     */
    private async handleEvent(event: AppEvent): Promise<void> {
        // Skip system events from routing (they're internal)
        if (event.type?.startsWith('APP:') && event.source === 'system') {
            return;
        }

        // Check if we have handlers
        if (!router.hasHandler(event.type)) {
            return; // No handlers, nothing to do
        }

        if (!this.context) {
            console.error('[Orchestrator] Context not initialized');
            return;
        }

        // Set current event in context
        setCurrentEvent(event);

        try {
            // Run guards
            const guardResult = await runGuards(event, this.context);

            if (!guardResult.allowed) {
                // Emit guard blocked event
                eventBus.emit({
                    type: SystemEventTypes.GUARD_BLOCKED,
                    source: 'system',
                    payload: {
                        originalEvent: { type: event.type },
                        reason: guardResult.reason,
                    },
                    meta: { correlationId: event.correlationId },
                });

                console.log(`[Orchestrator] Guard blocked: ${event.type} - ${guardResult.reason}`);
                return;
            }

            // Get and execute handlers
            const handlers = router.getHandlers(event.type);

            for (const { handler, feature } of handlers) {
                try {
                    await handler(event, this.context);
                } catch (error) {
                    console.error(`[Orchestrator] Handler error in ${feature}:`, error);

                    // Emit handler error event
                    eventBus.emit({
                        type: SystemEventTypes.HANDLER_ERROR,
                        source: 'system',
                        payload: {
                            originalEvent: { type: event.type },
                            feature,
                            error: (error as Error).message,
                        },
                        meta: { correlationId: event.correlationId },
                    });

                    logError(error as Error, event, this.context);
                }
            }

            // Check if we should snapshot after this event
            if (shouldSnapshot(event)) {
                // Get state to snapshot (feature should put it in context.data)
                const state = (this.context.data.snapshotState as Record<string, unknown>) || {};
                await createSnapshot(event, state, this.context);
            }

        } finally {
            // Clear current event
            setCurrentEvent(null);
            // Clear snapshot data
            if (this.context) {
                delete this.context.data.snapshotState;
            }
        }
    }

    /**
     * Dispose the orchestrator
     */
    dispose(): void {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
        this.context = null;
        this.initialized = false;
        console.log('[Orchestrator] Disposed');
    }

    /**
     * Check if initialized
     */
    isInitialized(): boolean {
        return this.initialized;
    }

    /**
     * Get stats
     */
    getStats(): { initialized: boolean; router: ReturnType<typeof router.getStats> } {
        return {
            initialized: this.initialized,
            router: router.getStats(),
        };
    }
}

// ============================================
// Singleton Instance
// ============================================
export const orchestrator = new Orchestrator();
