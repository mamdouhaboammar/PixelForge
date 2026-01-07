/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Interaction Layer - Type Definitions
 * 
 * Core types for the local interaction state system that separates
 * real-time UI updates from committed app state.
 */

// ============================================
// Core Geometry Types
// ============================================

/**
 * 2D point coordinates
 */
export interface Point2D {
    x: number;
    y: number;
}

/**
 * 2D transform with position, scale, and rotation
 */
export interface Transform2D {
    position: Point2D;
    scale: number;
    rotation: number; // degrees
}

/**
 * Bounding box for resize operations
 */
export interface BoundingBox {
    x: number;
    y: number;
    width: number;
    height: number;
}

// ============================================
// Interaction Types
// ============================================

/**
 * Types of interactions supported by the system
 */
export type InteractionType =
    | 'drag'
    | 'resize'
    | 'rotate'
    | 'pan'
    | 'zoom'
    | 'slider';

/**
 * Resize handle positions
 */
export type ResizeHandle =
    | 'top-left'
    | 'top'
    | 'top-right'
    | 'right'
    | 'bottom-right'
    | 'bottom'
    | 'bottom-left'
    | 'left';

/**
 * Current state of an interaction
 */
export type InteractionState = 'idle' | 'pending' | 'active' | 'committing';

// ============================================
// Session Types
// ============================================

/**
 * Represents an active interaction session
 * All intermediate state is stored here, not in React state
 */
export interface InteractionSession {
    /** Unique session ID */
    id: string;

    /** Type of interaction */
    type: InteractionType;

    /** ID of the object being interacted with */
    objectId: string;

    /** Timestamp when interaction started */
    startedAt: number;

    /** Initial transform when interaction began */
    initialTransform: Transform2D;

    /** Current transform (updated on every move) */
    currentTransform: Transform2D;

    /** Initial pointer position */
    initialPointer: Point2D;

    /** Current pointer position */
    currentPointer: Point2D;

    /** Whether the interaction is currently active */
    isActive: boolean;

    /** Optional resize handle being used */
    resizeHandle?: ResizeHandle;

    /** Whether snapping was used during this interaction */
    snapUsed?: boolean;

    /** Snap targets that were hit */
    snapTargets?: string[];
}

/**
 * Configuration for creating a new session
 */
export interface SessionConfig {
    objectId: string;
    type: InteractionType;
    initialTransform: Transform2D;
    initialPointer: Point2D;
    resizeHandle?: ResizeHandle;
}

// ============================================
// Commit Types
// ============================================

/**
 * Payload for committing an interaction to the global store/bus
 */
export interface InteractionCommitPayload {
    /** ID of the object that was transformed */
    objectId: string;

    /** Transform before the interaction */
    initialTransform: Transform2D;

    /** Final transform after the interaction */
    finalTransform: Transform2D;

    /** Type of interaction that was performed */
    interactionType: InteractionType;

    /** Duration of the interaction in milliseconds */
    duration: number;

    /** Whether snapping was used */
    snapUsed?: boolean;

    /** IDs of snap targets that were used */
    snapTargets?: string[];
}

/**
 * Commit handler function type
 */
export type CommitHandler = (payload: InteractionCommitPayload) => void;

// ============================================
// Scheduler Types
// ============================================

/**
 * Callback for scheduled visual updates
 */
export type ScheduledCallback = () => void;

/**
 * Scheduler state for tracking pending updates
 */
export interface SchedulerState {
    pendingCallback: ScheduledCallback | null;
    frameId: number | null;
    lastFrameTime: number;
}

// ============================================
// Metrics Types (Dev Only)
// ============================================

/**
 * Performance metrics for development
 */
export interface InteractionMetrics {
    /** Number of pointer move events received */
    moveEventsCount: number;

    /** Number of rAF frames that applied updates */
    rafAppliesCount: number;

    /** Number of commits made */
    commitsCount: number;

    /** Average time between frames in ms */
    avgFrameTime: number;

    /** Maximum frame time observed */
    maxFrameTime: number;

    /** Timestamp when metrics collection started */
    startedAt: number;
}

/**
 * Metrics snapshot for display
 */
export interface MetricsSnapshot extends InteractionMetrics {
    /** Duration since metrics started in ms */
    duration: number;

    /** Move events per second */
    moveEventsPerSecond: number;

    /** rAF applies per second */
    rafAppliesPerSecond: number;
}

// ============================================
// Hook Types
// ============================================

/**
 * Pointer event handlers returned by useDraggable
 */
export interface DragHandlers {
    onPointerDown: (e: React.PointerEvent) => void;
    onPointerMove: (e: React.PointerEvent) => void;
    onPointerUp: (e: React.PointerEvent) => void;
    onPointerCancel: (e: React.PointerEvent) => void;
}

/**
 * State returned by interaction hooks
 */
export interface InteractionHookState {
    isInteracting: boolean;
    interactionType: InteractionType | null;
}

/**
 * Combined return type for useDraggable hook
 */
export interface UseDraggableResult {
    handlers: DragHandlers;
    state: InteractionHookState;
    /** Ref to attach to the draggable element */
    elementRef: React.RefObject<HTMLElement>;
}

/**
 * Options for useDraggable hook
 */
export interface UseDraggableOptions {
    /** Whether dragging is disabled */
    disabled?: boolean;

    /** Callback when drag starts */
    onDragStart?: (session: InteractionSession) => void;

    /** Callback during drag (throttled to rAF) */
    onDrag?: (session: InteractionSession) => void;

    /** Callback when drag ends */
    onDragEnd?: (payload: InteractionCommitPayload) => void;

    /** Callback when drag is cancelled */
    onDragCancel?: () => void;
}
