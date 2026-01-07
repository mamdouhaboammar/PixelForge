/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Orchestrator - Router
 * 
 * Maps event types to handlers.
 * Single source of truth for event routing.
 */

import type { AppEvent, OrchestratorContext } from './context';

// ============================================
// Handler Types
// ============================================
export type EventHandler<T = AppEvent> = (
    event: T,
    ctx: OrchestratorContext
) => void | Promise<void>;

export interface HandlerRegistration {
    type: string;
    handler: EventHandler;
    feature: string;
    priority?: number;
}

// ============================================
// Router Class
// ============================================
class EventRouter {
    private handlers = new Map<string, HandlerRegistration[]>();
    private featureHandlers = new Map<string, string[]>(); // feature -> types[]

    /**
     * Register a handler for an event type
     */
    register(registration: HandlerRegistration): void {
        const { type, feature } = registration;

        if (!this.handlers.has(type)) {
            this.handlers.set(type, []);
        }

        this.handlers.get(type)!.push(registration);

        // Sort by priority (higher first)
        this.handlers.get(type)!.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

        // Track feature -> types mapping
        if (!this.featureHandlers.has(feature)) {
            this.featureHandlers.set(feature, []);
        }
        if (!this.featureHandlers.get(feature)!.includes(type)) {
            this.featureHandlers.get(feature)!.push(type);
        }
    }

    /**
     * Get all handlers for an event type
     */
    getHandlers(type: string): HandlerRegistration[] {
        return this.handlers.get(type) ?? [];
    }

    /**
     * Check if a type has handlers
     */
    hasHandler(type: string): boolean {
        return this.handlers.has(type) && this.handlers.get(type)!.length > 0;
    }

    /**
     * Get all registered types
     */
    getRegisteredTypes(): string[] {
        return Array.from(this.handlers.keys());
    }

    /**
     * Get types registered by a feature
     */
    getFeatureTypes(feature: string): string[] {
        return this.featureHandlers.get(feature) ?? [];
    }

    /**
     * Unregister all handlers for a feature
     */
    unregisterFeature(feature: string): void {
        const types = this.featureHandlers.get(feature) ?? [];

        for (const type of types) {
            const handlers = this.handlers.get(type);
            if (handlers) {
                this.handlers.set(
                    type,
                    handlers.filter(h => h.feature !== feature)
                );
                if (this.handlers.get(type)!.length === 0) {
                    this.handlers.delete(type);
                }
            }
        }

        this.featureHandlers.delete(feature);
    }

    /**
     * Clear all registrations (for testing)
     */
    clear(): void {
        this.handlers.clear();
        this.featureHandlers.clear();
    }

    /**
     * Get router stats
     */
    getStats(): { types: number; handlers: number; features: number } {
        let totalHandlers = 0;
        for (const handlers of this.handlers.values()) {
            totalHandlers += handlers.length;
        }

        return {
            types: this.handlers.size,
            handlers: totalHandlers,
            features: this.featureHandlers.size,
        };
    }
}

// ============================================
// Singleton Instance
// ============================================
export const router = new EventRouter();

// ============================================
// Helper Functions
// ============================================

/**
 * Register multiple handlers at once
 */
export function registerHandlers(
    feature: string,
    handlers: Record<string, EventHandler>
): void {
    for (const [type, handler] of Object.entries(handlers)) {
        router.register({ type, handler, feature });
    }
}

/**
 * Create a typed handler registration helper
 */
export function createFeatureRegistrar(feature: string) {
    return {
        on: <T = AppEvent>(type: string, handler: EventHandler<T>, priority?: number) => {
            router.register({ type, handler: handler as EventHandler, feature, priority });
        },
        unregister: () => {
            router.unregisterFeature(feature);
        },
    };
}
