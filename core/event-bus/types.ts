/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Event Bus - Type Definitions
 * 
 * All event types, sources, channels, and the core event envelope.
 * This is the contract that ALL events must follow.
 */

// ============================================
// Event Sources
// ============================================
export type EventSource = 'ui' | 'orchestrator' | 'engine' | 'system';

// ============================================
// Event Channels
// ============================================
export type EventChannel =
    | 'APP'       // Application-level events
    | 'NAV'       // Navigation events
    | 'STAGE'     // Stage tool events
    | 'DIRECTOR'  // Creative Director events
    | 'AI'        // AI/LLM events
    | 'DB'        // Database events
    | 'HISTORY'   // Undo/redo/snapshot events
    | 'UI'        // UI state events
    | 'UPSCALER'  // Upscaler tool
    | 'ENHANCER'  // Enhancer tool
    | 'MOCKUP'    // Mockup tool
    | 'SYSTEM';   // System/internal events

// ============================================
// Event Priority
// ============================================
export type EventPriority = 'high' | 'normal' | 'low';

// ============================================
// Event Metadata
// ============================================
export interface EventMeta {
    projectId?: string;
    toolId?: string;
    sceneId?: string;
    userId?: string;
    priority?: EventPriority;
    retryCount?: number;
    parentEventId?: string;
}

// ============================================
// Core Event Envelope
// ============================================
export interface AppEvent<TType extends string = string, TPayload = unknown> {
    /** Unique event ID */
    id: string;
    /** Event type (e.g., 'STAGE:RENDER_REQUESTED') */
    type: TType;
    /** Channel for routing and filtering */
    channel: EventChannel;
    /** Timestamp in milliseconds */
    ts: number;
    /** Origin of the event */
    source: EventSource;
    /** For tracing related events */
    correlationId?: string;
    /** Event-specific data */
    payload: TPayload;
    /** Additional metadata */
    meta?: EventMeta;
}

// ============================================
// Event Callback
// ============================================
export type EventCallback<T extends AppEvent = AppEvent> = (event: T) => void | Promise<void>;

// ============================================
// Middleware Types
// ============================================
export interface MiddlewareContext {
    /** Correlation ID for this event chain */
    correlationId: string;
    /** Timing start for performance tracking */
    startTime: number;
    /** Whether to stop propagation */
    stopped: boolean;
    /** Custom data bag for middleware communication */
    data: Record<string, unknown>;
}

export type MiddlewareNext = () => void | Promise<void>;

export type Middleware = (
    event: AppEvent,
    next: MiddlewareNext,
    ctx: MiddlewareContext
) => void | Promise<void>;

// ============================================
// Event Handler Types
// ============================================
export interface EventHandler<T extends AppEvent = AppEvent> {
    type: T['type'];
    handler: EventCallback<T>;
    priority?: EventPriority;
}

// ============================================
// System Events (Always Available)
// ============================================
export const SystemEventTypes = {
    // Application lifecycle
    APP_INIT: 'APP:INIT',
    APP_READY: 'APP:READY',
    APP_ERROR: 'APP:ERROR',

    // Event system
    EVENT_REJECTED: 'APP:EVENT_REJECTED',
    GUARD_BLOCKED: 'APP:GUARD_BLOCKED',
    HANDLER_ERROR: 'APP:HANDLER_ERROR',

    // Navigation
    NAV_CHANGED: 'NAV:CHANGED',
    TOOL_OPENED: 'NAV:TOOL_OPENED',
    TOOL_CLOSED: 'NAV:TOOL_CLOSED',
} as const;

export type SystemEventType = typeof SystemEventTypes[keyof typeof SystemEventTypes];

// ============================================
// Rejected Event Payload
// ============================================
export interface EventRejectedPayload {
    originalEvent: Partial<AppEvent>;
    reason: string;
    code: 'INVALID_TYPE' | 'INVALID_PAYLOAD' | 'RATE_LIMITED' | 'DUPLICATE' | 'GUARD_FAILED';
}

// ============================================
// Guard Result
// ============================================
export interface GuardResult {
    allowed: boolean;
    reason?: string;
}

export type Guard = (event: AppEvent, ctx: MiddlewareContext) => GuardResult | Promise<GuardResult>;

// ============================================
// Type Helpers
// ============================================

/**
 * Extract payload type for a specific event type
 */
export type PayloadOf<T extends AppEvent> = T extends AppEvent<string, infer P> ? P : never;

/**
 * Create typed event factory
 */
export function createEvent<TType extends string, TPayload>(
    type: TType,
    channel: EventChannel,
    payload: TPayload,
    source: EventSource = 'ui',
    meta?: EventMeta
): AppEvent<TType, TPayload> {
    return {
        id: crypto.randomUUID(),
        type,
        channel,
        ts: Date.now(),
        source,
        payload,
        meta,
    };
}
