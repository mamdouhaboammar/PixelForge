/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Stage - Error Classes
 * Typed error handling for Stage operations
 */

// ============================================
// Base Stage Error
// ============================================
export class StageError extends Error {
    public readonly code: string;
    public readonly context?: Record<string, any>;

    constructor(message: string, code: string, context?: Record<string, any>) {
        super(message);
        this.name = 'StageError';
        this.code = code;
        this.context = context;
        Object.setPrototypeOf(this, StageError.prototype);
    }

    toJSON() {
        return {
            name: this.name,
            message: this.message,
            code: this.code,
            context: this.context
        };
    }
}

// ============================================
// Validation Errors
// ============================================
export class ValidationError extends StageError {
    public readonly field?: string;

    constructor(message: string, field?: string, context?: Record<string, any>) {
        super(message, 'VALIDATION_ERROR', { ...context, field });
        this.name = 'ValidationError';
        this.field = field;
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}

// ============================================
// Render Errors
// ============================================
export class RenderError extends StageError {
    public readonly sceneId: string;
    public readonly phase: 'preflight' | 'prompt' | 'generation' | 'parsing' | 'storage';

    constructor(
        message: string,
        sceneId: string,
        phase: RenderError['phase'],
        context?: Record<string, any>
    ) {
        super(message, 'RENDER_ERROR', { ...context, sceneId, phase });
        this.name = 'RenderError';
        this.sceneId = sceneId;
        this.phase = phase;
        Object.setPrototypeOf(this, RenderError.prototype);
    }
}

// ============================================
// Persistence Errors
// ============================================
export class PersistenceError extends StageError {
    public readonly operation: 'read' | 'write' | 'delete' | 'migrate';
    public readonly table?: string;

    constructor(
        message: string,
        operation: PersistenceError['operation'],
        table?: string,
        context?: Record<string, any>
    ) {
        super(message, 'PERSISTENCE_ERROR', { ...context, operation, table });
        this.name = 'PersistenceError';
        this.operation = operation;
        this.table = table;
        Object.setPrototypeOf(this, PersistenceError.prototype);
    }
}

// ============================================
// AI Errors
// ============================================
export class AIError extends StageError {
    public readonly aiPhase: 'request' | 'response' | 'parsing' | 'validation';
    public readonly retryable: boolean;

    constructor(
        message: string,
        aiPhase: AIError['aiPhase'],
        retryable: boolean = true,
        context?: Record<string, any>
    ) {
        super(message, 'AI_ERROR', { ...context, aiPhase, retryable });
        this.name = 'AIError';
        this.aiPhase = aiPhase;
        this.retryable = retryable;
        Object.setPrototypeOf(this, AIError.prototype);
    }
}

// ============================================
// Asset Errors
// ============================================
export class AssetError extends StageError {
    public readonly assetId?: string;
    public readonly reason: 'size' | 'type' | 'corrupt' | 'not_found' | 'storage';

    constructor(
        message: string,
        reason: AssetError['reason'],
        assetId?: string,
        context?: Record<string, any>
    ) {
        super(message, 'ASSET_ERROR', { ...context, reason, assetId });
        this.name = 'AssetError';
        this.assetId = assetId;
        this.reason = reason;
        Object.setPrototypeOf(this, AssetError.prototype);
    }
}

// ============================================
// History Errors
// ============================================
export class HistoryError extends StageError {
    public readonly operation: 'undo' | 'redo' | 'restore' | 'snapshot';

    constructor(
        message: string,
        operation: HistoryError['operation'],
        context?: Record<string, any>
    ) {
        super(message, 'HISTORY_ERROR', { ...context, operation });
        this.name = 'HistoryError';
        this.operation = operation;
        Object.setPrototypeOf(this, HistoryError.prototype);
    }
}

// ============================================
// Error Type Guards
// ============================================
export function isStageError(error: unknown): error is StageError {
    return error instanceof StageError;
}

export function isValidationError(error: unknown): error is ValidationError {
    return error instanceof ValidationError;
}

export function isRenderError(error: unknown): error is RenderError {
    return error instanceof RenderError;
}

export function isPersistenceError(error: unknown): error is PersistenceError {
    return error instanceof PersistenceError;
}

export function isAIError(error: unknown): error is AIError {
    return error instanceof AIError;
}

export function isAssetError(error: unknown): error is AssetError {
    return error instanceof AssetError;
}

export function isHistoryError(error: unknown): error is HistoryError {
    return error instanceof HistoryError;
}

// ============================================
// Error Factory
// ============================================
export const StageErrors = {
    validation: (message: string, field?: string) => new ValidationError(message, field),
    render: (message: string, sceneId: string, phase: RenderError['phase']) =>
        new RenderError(message, sceneId, phase),
    persistence: (message: string, operation: PersistenceError['operation'], table?: string) =>
        new PersistenceError(message, operation, table),
    ai: (message: string, phase: AIError['aiPhase'], retryable = true) =>
        new AIError(message, phase, retryable),
    asset: (message: string, reason: AssetError['reason'], assetId?: string) =>
        new AssetError(message, reason, assetId),
    history: (message: string, operation: HistoryError['operation']) =>
        new HistoryError(message, operation),
};
