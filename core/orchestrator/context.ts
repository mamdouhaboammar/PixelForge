/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge Orchestrator - Context
 * 
 * Shared dependencies container for handlers.
 * Handlers receive context, never import services directly.
 */

// ============================================
// Repository Interfaces
// ============================================
export interface SnapshotRepository {
    save(snapshot: Snapshot): Promise<void>;
    get(id: string): Promise<Snapshot | null>;
    getByProject(projectId: string): Promise<Snapshot[]>;
    delete(id: string): Promise<void>;
}

export interface Snapshot {
    id: string;
    projectId: string;
    toolId: string;
    eventId: string;
    eventType: string;
    state: Record<string, unknown>;
    createdAt: number;
}

// ============================================
// Event Types (compatible with both legacy and enhanced bus)
// ============================================
export type EventChannel = 'APP' | 'NAV' | 'STAGE' | 'DIRECTOR' | 'AI' | 'DB' | 'HISTORY' | 'UI' | 'SYSTEM' | 'MOCKUP' | 'ENHANCER' | 'GENERATOR' | 'UPSCALER' | 'CONCEPTS' | 'REFERENCE';

export interface AppEvent {
    id: string;
    type: string;
    source?: string;
    channel?: EventChannel;
    ts?: number;
    timestamp?: number;
    correlationId?: string;
    payload?: unknown;
    meta?: {
        correlationId?: string;
        projectId?: string;
        toolId?: string;
        sceneId?: string;
        priority?: 'low' | 'normal' | 'high';
    };
}

// ============================================
// AI Service Interface
// ============================================
export interface AIService {
    generate(prompt: string, options?: Record<string, unknown>): Promise<string>;
    analyze(input: unknown): Promise<unknown>;
}

// ============================================
// Emit Function Type
// ============================================
export type EmitFn = <TType extends string, TPayload>(
    type: TType,
    channel: EventChannel,
    payload: TPayload,
    correlationId?: string
) => void;

// ============================================
// Orchestrator Context
// ============================================
export interface OrchestratorContext {
    /** Emit a new event */
    emit: EmitFn;

    /** Current event being processed */
    currentEvent: AppEvent | null;

    /** Repositories */
    repos: {
        snapshots: SnapshotRepository;
    };

    /** Services */
    services: {
        ai?: AIService;
    };

    /** Get current project ID */
    getProjectId: () => string | null;

    /** Get current tool ID */
    getToolId: () => string | null;

    /** Custom data bag for cross-handler communication */
    data: Record<string, unknown>;
}

// ============================================
// Context Factory
// ============================================
let currentContext: OrchestratorContext | null = null;

export function createContext(
    emit: EmitFn,
    repos: OrchestratorContext['repos'],
    services?: Partial<OrchestratorContext['services']>
): OrchestratorContext {
    currentContext = {
        emit,
        currentEvent: null,
        repos,
        services: services ?? {},
        getProjectId: () => currentContext?.currentEvent?.meta?.projectId ?? null,
        getToolId: () => currentContext?.currentEvent?.meta?.toolId ?? null,
        data: {},
    };

    return currentContext;
}

export function getContext(): OrchestratorContext | null {
    return currentContext;
}

export function setCurrentEvent(event: AppEvent | null): void {
    if (currentContext) {
        currentContext.currentEvent = event;
    }
}
