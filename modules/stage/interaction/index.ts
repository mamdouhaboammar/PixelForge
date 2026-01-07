/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Interaction Layer - Public API
 * 
 * Standardized interaction architecture for high-frequency canvas operations.
 * Separates real-time local state from committed app state.
 */

// Types
export type {
    Point2D,
    Transform2D,
    BoundingBox,
    InteractionType,
    ResizeHandle,
    InteractionState,
    InteractionSession,
    SessionConfig,
    InteractionCommitPayload,
    CommitHandler,
    ScheduledCallback,
    SchedulerState,
    InteractionMetrics,
    MetricsSnapshot,
    DragHandlers,
    InteractionHookState,
    UseDraggableResult,
    UseDraggableOptions,
} from './interaction.types';

// Session Management
export {
    startSession,
    updateSessionTransform,
    updateSessionPointer,
    getSession,
    hasActiveSession,
    getCurrentTransform,
    getTransformDelta,
    commitSession,
    cancelSession,
    subscribeToSession,
    applyPositionDelta,
    calculatePositionDelta,
    markSnapUsed,
} from './interaction.session';

// Scheduler
export {
    scheduleUpdate,
    cancelAllUpdates,
    hasPendingUpdate,
    createThrottledCallback,
    createDebouncedCallback,
} from './interaction.scheduler';

// Commit
export {
    commitInteraction,
    commitBatchInteraction,
    createHistoryEntry,
    hasSignificantChange,
    OBJECT_TRANSFORM_COMMITTED,
} from './interaction.commit';

// React Hooks
export {
    useDraggable,
    useSliderInteraction,
    useInteractionState,
} from './interaction.hooks';

// Metrics (Dev Only)
export {
    startMetricsTracking,
    stopMetricsTracking,
    isMetricsTrackingActive,
    recordMoveEvent,
    recordCommit,
    getMetricsSnapshot,
    resetMetrics,
    formatMetricsForDisplay,
    logMetricsToConsole,
    checkPerformanceIssues,
} from './interaction.metrics';
