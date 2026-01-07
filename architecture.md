# PixelForge Studio - Architecture Documentation

> **Version**: 1.0.0  
> **Last Updated**: 2026-01-03  
> **Status**: Living Document

---

## Table of Contents

1. [Overview](#1-overview)
2. [Product Architecture Map](#2-product-architecture-map)
3. [Frontend Architecture](#3-frontend-architecture)
4. [Event Bus + Orchestrator](#4-event-bus--orchestrator)
5. [State Management](#5-state-management)
6. [Storage Architecture](#6-storage-architecture)
7. [AI Layer Architecture](#7-ai-layer-architecture)
8. [Performance Architecture](#8-performance-architecture)
9. [Security & Privacy](#9-security--privacy)
10. [Observability](#10-observability)
11. [Future Evolution](#11-future-evolution)
12. [Architecture Decision Records](#12-architecture-decision-records)

---

## 1. Overview

### 1.1 What is PixelForge Studio?

PixelForge Studio is a **local-first, AI-powered creative operating system** for professional image generation, enhancement, and mockup creation. It runs entirely in the browser with optional cloud AI services.

### 1.2 Core Principles

| Principle | Description |
|-----------|-------------|
| **Local-First** | Data stored in browser IndexedDB, works offline |
| **Event-Driven** | Decoupled components communicate via event bus |
| **Modular** | Features isolated in self-contained modules |
| **AI-Native** | Gemini 3 Pro integrated at every layer |
| **Type-Safe** | Strict TypeScript throughout |
| **Accessible** | WCAG 2.2 compliance, RTL support |

### 1.3 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           PixelForge Studio                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────┐    Events    ┌─────────────┐    AI Calls   ┌─────────┐ │
│  │    UI       │ ──────────▶ │ Orchestrator │ ───────────▶ │ Gemini  │ │
│  │  (React)    │ ◀────────── │              │ ◀─────────── │ 3 Pro   │ │
│  └─────────────┘    State    └─────────────┘   Responses   └─────────┘ │
│         │                           │                                   │
│         │ State                     │ Side Effects                      │
│         ▼                           ▼                                   │
│  ┌─────────────┐            ┌─────────────┐                             │
│  │   Zustand   │            │   Dexie     │                             │
│  │   Stores    │            │  IndexedDB  │                             │
│  └─────────────┘            └─────────────┘                             │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Product Architecture Map

### 2.1 Tool Modules

| Tool ID | Name | Purpose | Module Path |
|---------|------|---------|-------------|
| `stage` | PixelForge Stage | Scene composer, mockup intelligence | `modules/stage/` |
| `enhance` | Image Enhancer | Lighting, color, texture improvements | `modules/enhancer/` |
| `upscale` | Smart Upscaler | AI-powered image upscaling | `modules/upscaler/` |
| `concept-expander` | Creative Director | Moodboards and storyboards | `modules/creative-director/` |
| `reference` | Reference Generator | Style-based variations | `modules/reference/` |
| `generate` | Prompt to Image | Text-to-image generation | `modules/generator/` |

### 2.2 Module Responsibilities

```
modules/
├── stage/              # PixelForge Stage - The main creative tool
│   ├── ai/             # AI services for scene analysis, rendering
│   ├── camera/         # Camera angle and perspective logic
│   ├── canvas/         # Canvas rendering and manipulation
│   ├── core/           # Types, events, constants
│   ├── design/         # Design asset analysis
│   ├── events/         # Event handlers and registration
│   ├── export/         # Export functionality (PNG, JPG, etc.)
│   ├── history/        # Undo/redo stack implementation
│   ├── hooks/          # React hooks for Stage
│   ├── lighting/       # Lighting engine
│   ├── materials/      # Material and texture system
│   ├── objects/        # Target object management
│   ├── presets/        # Scene presets library
│   ├── render/         # Render pipeline
│   ├── rendering/      # GPU rendering utilities
│   ├── scene/          # Scene model and state
│   ├── store/          # Zustand store
│   ├── tools/          # Tool implementations
│   ├── ui/             # React components
│   └── vault/          # Dexie persistence
│
├── creative-director/  # Moodboard & Storyboard Generator
│   ├── ai/             # Brief intelligence, moodboard AI
│   ├── core/           # Types and events
│   ├── events/         # Event handlers
│   ├── export/         # PDF/image export
│   ├── memory/         # Session memory
│   ├── store/          # Zustand store
│   └── ui/             # React components
│
├── assistant/          # AI Assistant Panel
├── concepts/           # Concept expansion
├── enhancer/           # Image enhancement
├── generator/          # Prompt-to-image
├── mockup/             # Legacy mockup (deprecated)
├── reference/          # Reference generation
└── upscaler/           # Image upscaling
```

### 2.3 Shared Infrastructure

```
core/
├── command-palette/    # Cmd+K command palette
├── event-bus/          # Enhanced event bus with middleware
│   ├── bus.ts          # EnhancedEventBus class
│   ├── types.ts        # Event types, channels, payloads
│   ├── middleware/     # Logging, rate limiting, validation
│   └── utils/          # ID generation, helpers
├── orchestrator/       # Feature registration and routing
│   ├── orchestrator.ts # Main orchestrator class
│   ├── router.ts       # Event-to-handler routing
│   ├── guards.ts       # Pre-execution guards
│   ├── effects.ts      # Post-execution effects (snapshots)
│   └── context.ts      # Execution context
├── shortcuts/          # Keyboard shortcut system
└── storage/            # Storage utilities
```

---

## 3. Frontend Architecture

### 3.1 Component Hierarchy

```
<App>
├── <ErrorBoundaryRoot>                # Root crash guard (react-error-boundary)
│   ├── <QueryClientProvider>          # React Query
│   │   ├── <HashRouter>               # Routing
│   │   │   ├── <TooltipProvider>      # Tooltip context
│   │   │   │   ├── <CommandPaletteProvider>
│   │   │   │   │   ├── <AppContent>   # Main layout
│   │   │   │   │   │   ├── <header>   # Navbar
│   │   │   │   │   │   ├── <main>     # Routes
│   │   │   │   │   │   │   ├── <Dashboard>
│   │   │   │   │   │   │   └── <FeatureErrorBoundary toolId=...>
│   │   │   │   │   │   │       └── <ToolWorkspace>
│   │   │   │   │   │   └── <footer>   # Brand footer
│   │   │   │   │   └── {Global Overlays}
```

### 3.2 UI Center System

The UI Center (`ui/`) provides a centralized component library ensuring visual consistency.

```
ui/
├── components/         # Base UI primitives
│   ├── Button.tsx      # All button variants
│   ├── TextField.tsx   # Text input with validation
│   ├── Textarea.tsx    # Multi-line input
│   ├── Card.tsx        # Container component
│   ├── Modal.tsx       # Dialog system
│   ├── Badge.tsx       # Status indicators
│   └── index.ts        # Barrel export
├── patterns/           # Composite patterns
│   ├── EmptyState.tsx  # Empty content placeholders
│   ├── LoadingState.tsx# Loading indicators
│   └── DisabledReason.tsx # Disabled state explanations
├── theme/              # Design tokens
│   ├── tokens.ts       # Colors, spacing, typography
│   └── index.ts        # Theme export
├── shortcuts/          # Keyboard shortcut UI
│   └── ShortcutsModal.tsx # Shortcut reference modal
└── index.ts            # Main export (single import point)
```

**Usage Pattern:**

```tsx
// Always import from the barrel
import { Button, TextField, Card, tokens } from '@/ui';
```

### 3.3 Routing Architecture

```typescript
// HashRouter-based routing (works on static hosts)
<Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/tool/:toolId" element={<ToolWorkspace />} />
</Routes>

// Tool IDs map to TOOLS array in constants.tsx
const TOOLS: ToolConfig[] = [
    { id: 'stage', nameEn: 'PixelForge Stage', ... },
    { id: 'enhance', nameEn: 'Image Enhancer', ... },
    // ...
];
```

### 3.4 Feature Module Boundaries

Each feature module is self-contained with clear boundaries:

```
┌───────────────────────────────────────────────────────────────┐
│                      Feature Module                           │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────┐     ┌──────────┐     ┌─────────┐               │
│  │   UI    │────▶│  Events  │────▶│ Handlers│               │
│  │Components│     │ (types)  │     │         │               │
│  └─────────┘     └──────────┘     └────┬────┘               │
│                                        │                     │
│                      ┌─────────────────┼─────────────────┐   │
│                      ▼                 ▼                 ▼   │
│               ┌──────────┐     ┌──────────┐     ┌───────────┐│
│               │  Store   │     │ Services │     │   Vault   ││
│               │ (Zustand)│     │   (AI)   │     │ (IndexedDB)││
│               └──────────┘     └──────────┘     └───────────┘│
│                                                               │
└───────────────────────────────────────────────────────────────┘
          │                                           │
          │ Events (out)                   Events (in)│
          ▼                                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Orchestrator                             │
└─────────────────────────────────────────────────────────────────┘
```

**Communication Rules:**

- UI → Events: Components emit events, never call services directly
- Events → Handlers: Orchestrator routes events to registered handlers
- Handlers → Store: Handlers update stores after processing
- Handlers → Vault: Handlers persist data as needed
- NO direct imports between feature modules

---

## 4. Event Bus + Orchestrator

### 4.1 Event Model

Every event follows the `AppEvent` envelope:

```typescript
interface AppEvent<TType extends string = string, TPayload = unknown> {
    id: string;                    // Unique event ID
    type: TType;                   // e.g., 'STAGE:RENDER_REQUESTED'
    channel: EventChannel;         // Routing channel
    ts: number;                    // Timestamp
    source: EventSource;           // 'ui' | 'orchestrator' | 'engine' | 'system'
    correlationId?: string;        // For tracing related events
    payload: TPayload;             // Event-specific data
    meta?: EventMeta;              // Priority, project context, etc.
}
```

### 4.2 Event Channels

| Channel | Purpose | Examples |
|---------|---------|----------|
| `APP` | Application lifecycle | `APP:INIT`, `APP:ERROR` |
| `NAV` | Navigation | `NAV:CHANGED`, `NAV:TOOL_OPENED` |
| `STAGE` | Stage tool events | `STAGE:RENDER_REQUESTED` |
| `DIRECTOR` | Creative Director | `DIRECTOR:BRIEF_SUBMITTED` |
| `AI` | AI/LLM events | `AI:GENERATION_COMPLETED` |
| `DB` | Database events | `DB:SAVE_COMPLETED` |
| `HISTORY` | Undo/redo | `HISTORY:UNDO`, `HISTORY:REDO` |
| `UI` | UI state | `UI:MODAL_OPENED` |
| `SYSTEM` | Internal system | Error handling, lifecycle |

### 4.3 Middleware Pipeline

Events pass through middleware before reaching handlers:

```
Event → [Logging] → [Validation] → [Rate Limiting] → [Guards] → Handler
                                                         ↓
                                                    [Effects]
                                                         ↓
                                                   [Snapshots]
```

**Available Middleware:**

```typescript
// core/event-bus/middleware/
├── logging.middleware.ts    # Console logging with timing
├── validation.middleware.ts # Payload schema validation
├── rateLimit.middleware.ts  # Prevent event flooding
├── dedup.middleware.ts      # Prevent duplicate events
└── index.ts                 # Barrel export
```

### 4.4 Orchestrator Flow

```typescript
// Simplified orchestrator flow
class Orchestrator {
    async handleEvent(event: AppEvent) {
        // 1. Check if we have handlers
        if (!router.hasHandler(event.type)) return;
        
        // 2. Run guards (can block event)
        const guardResult = await runGuards(event, context);
        if (!guardResult.allowed) {
            emit('APP:GUARD_BLOCKED', { reason: guardResult.reason });
            return;
        }
        
        // 3. Execute handlers
        const handlers = router.getHandlers(event.type);
        for (const { handler } of handlers) {
            await handler(event, context);
        }
        
        // 4. Run effects (snapshots, logging)
        if (shouldSnapshot(event)) {
            await createSnapshot(event, state);
        }
    }
}
```

### 4.5 Example Event Flows

#### Prompt-to-Image Generation Flow

```mermaid
sequenceDiagram
    participant UI as Generate UI
    participant Bus as Event Bus
    participant Orch as Orchestrator
    participant AI as AI Service
    participant Store as Store
    participant Vault as Vault

    UI->>Bus: GENERATE:RENDER_REQUESTED
    Bus->>Orch: Route event
    Orch->>Orch: Run guards (check permissions)
    Orch->>AI: generateWithGemini(prompt)
    AI-->>Orch: image result
    Orch->>Store: setGeneratedImage(result)
    Orch->>Vault: saveOutput(output)
    Orch->>Bus: GENERATE:RENDER_COMPLETED
    Bus->>UI: Update UI
```

#### Scene Render Flow (Stage)

```mermaid
sequenceDiagram
    participant UI as Stage UI
    participant Bus as Event Bus
    participant Handler as Stage Handler
    participant AI as Stage AI
    participant Store as Stage Store
    participant Vault as Stage Vault

    UI->>Bus: STAGE:RENDER_REQUESTED
    Bus->>Handler: handleRenderRequested
    Handler->>Store: setSceneStatus('rendering')
    Handler->>AI: renderScene(sceneSpec)
    AI-->>Handler: rendered image
    Handler->>Store: addOutput(output)
    Handler->>Vault: saveOutput(output)
    Handler->>Bus: STAGE:RENDER_COMPLETED
    Bus->>UI: Update gallery
```

#### Creative Director Moodboard Flow

```mermaid
sequenceDiagram
    participant UI as Director UI
    participant Bus as Event Bus
    participant Handler as Director Handler
    participant AI as BriefIntelligence
    participant Store as Director Store

    UI->>Bus: DIRECTOR:BRIEF_SUBMITTED
    Bus->>Handler: handleBriefSubmitted
    Handler->>AI: analyzeBrief(briefText)
    AI-->>Handler: strategy + palette + assets
    Handler->>Store: setMoodboard(data)
    Handler->>Bus: DIRECTOR:MOODBOARD_GENERATED
    
    loop For each asset
        Handler->>AI: generateAssetImage(prompt)
        AI-->>Handler: asset image
        Handler->>Store: updateAsset(asset)
    end
    
    Handler->>Bus: DIRECTOR:GENERATION_COMPLETED
```

---

## 5. State Management

### 5.1 State Layer Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                    React Component State                     │
│  (useState, useReducer - UI-only, ephemeral)                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Zustand Stores                          │
│  (Global app state, persisted selections, settings)         │
├─────────────────────────────────────────────────────────────┤
│ • useToolStore     - Global tool state, preferences         │
│ • useStageStore    - Stage scenes, outputs, history         │
│ • useDirectorStore - Director projects, moodboards          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Dexie IndexedDB                           │
│  (Persistent storage - survives page refresh)               │
├─────────────────────────────────────────────────────────────┤
│ • db (global)      - history, queue, sessions               │
│ • StageVault       - projects, scenes, assets, outputs      │
│ • DirectorVault    - moodboards, storyboards                │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Zustand Store Patterns

**Standard Store Structure:**

```typescript
interface FeatureStore {
    // State
    items: Record<string, Item>;
    activeItemId: string | null;
    loading: boolean;
    error: string | null;
    
    // UI State
    uiState: {
        inspectorOpen: boolean;
        selectedTab: string;
    };
}

interface FeatureActions {
    // Item actions
    addItem: (item: Item) => void;
    updateItem: (id: string, updates: Partial<Item>) => void;
    deleteItem: (id: string) => void;
    
    // Loading state
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    
    // UI actions
    setUIState: (updates: Partial<UIState>) => void;
    
    // Reset
    reset: () => void;
}
```

**Store Creation Pattern:**

```typescript
import { create } from 'zustand';
import { devtools, subscribeWithSelector, persist } from 'zustand/middleware';
import { enablePatches } from 'immer';

enablePatches(); // For history tracking

export const useFeatureStore = create<State & Actions>()(
    devtools(
        subscribeWithSelector(
            persist(
                (set, get) => ({
                    // Initial state
                    ...initialState,
                    
                    // Actions
                    addItem: (item) => set(
                        state => ({ items: { ...state.items, [item.id]: item } }),
                        false,
                        'addItem' // Action name for devtools
                    ),
                }),
                {
                    name: 'feature-store', // localStorage key
                    partialize: (state) => ({
                        // Only persist these fields
                        userPreferences: state.userPreferences,
                    }),
                }
            )
        ),
        { name: 'Feature' } // Devtools name
    )
);
```

### 5.3 When to Use State Machines

Consider XState/state machines for:

- Multi-step wizards with validation
- Complex async workflows with retries
- Render pipelines with cancel support
- Processes with multiple failure modes

**Current Use Cases:**

- Stage render pipeline (states: idle → preparing → rendering → complete/failed)

---

## 6. Storage Architecture

### 6.1 Dexie Database Schema

**Global Database (`services/db.ts`):**

```typescript
class PixelForgeDB extends Dexie {
    history!: Table<HistoryItem>;      // Tool output history
    queue!: Table<UpscaleJob>;         // Batch processing queue
    events!: Table<AppEvent>;          // Event log
    vault!: Table<DirectorProject>;    // Creative Director projects
    sessions!: Table<SessionData>;     // Session snapshots
    imageBlobs!: Table<ImageBlobEntry>; // Optimized image storage
}
```

**Stage Vault (`modules/stage/vault/StageVault.ts`):**

```typescript
class StageVault extends Dexie {
    projects!: Table<StageProject>;     // Top-level projects
    stageScenes!: Table<StageScene>;    // Scenes within projects
    assets!: Table<StageAsset>;         // Design assets (metadata)
    assetBlobs!: Table<AssetBlob>;      // Asset binary data
    outputs!: Table<StageOutput>;       // Render outputs
    presets!: Table<StagePreset>;       // User/system presets
    jobs!: Table<StageRenderJob>;       // Render job queue
    history!: Table<HistoryEntry>;      // Undo/redo entries
    snapshots!: Table<Snapshot>;        // State snapshots
    vaultItems!: Table<VaultItem>;      // Secure storage (API keys)
}
```

### 6.2 Blob Storage Strategy

Images follow a reference-counting approach:

```typescript
interface ImageBlobEntry {
    id: string;        // SHA-256 hash of content
    blob: Blob;        // Actual binary data
    mimeType: string;  // image/png, image/jpeg
    size: number;      // Bytes
    createdAt: number; // Timestamp
    refCount: number;  // Number of references
}

// Deduplication: Same image stored once
async function storeImageBlob(imageData: string | Blob): Promise<string> {
    const blob = typeof imageData === 'string' ? base64ToBlob(imageData) : imageData;
    const id = await generateHash(blob);
    
    const existing = await db.imageBlobs.get(id);
    if (existing) {
        // Increment reference count
        await db.imageBlobs.update(id, { refCount: existing.refCount + 1 });
        return id;
    }
    
    // Store new blob
    await db.imageBlobs.put({ id, blob, refCount: 1, ... });
    return id;
}

// Cleanup: Release when no longer needed
async function releaseImageBlob(id: string) {
    const entry = await db.imageBlobs.get(id);
    if (entry.refCount <= 1) {
        await db.imageBlobs.delete(id);
    } else {
        await db.imageBlobs.update(id, { refCount: entry.refCount - 1 });
    }
}
```

### 6.3 Migration Strategy

All schema changes require versioned migrations:

```typescript
class MyVault extends Dexie {
    constructor() {
        super('MyVault');
        
        // Version 1: Initial schema
        this.version(1).stores({
            items: 'id, createdAt'
        });
        
        // Version 2: Add status field
        this.version(2).stores({
            items: 'id, createdAt, status'
        }).upgrade(async (tx) => {
            console.log('[Vault] Migrating v1 → v2...');
            await tx.table('items').toCollection().modify(item => {
                item.status = 'active'; // Default value
            });
        });
        
        // Version 3: Add new table
        this.version(3).stores({
            items: 'id, createdAt, status',
            newTable: 'id, itemId, timestamp'
        });
    }
}
```

---

## 7. AI Layer Architecture

### 7.1 Gemini Client Abstraction

```typescript
// utils/ai.ts - Unified AI interface
export const GEMINI_MODELS = {
    FLASH: 'gemini-3-flash-preview',  // Fast analysis
    PRO: 'gemini-3-pro-preview',      // Deep analysis
    IMAGE: 'gemini-3-pro-image-preview', // Image generation
} as const;

// Text generation
export async function generateWithGemini(
    prompt: string,
    config?: AIConfig
): Promise<string>;

// Streaming text
export async function streamFromGemini(
    prompt: string,
    callbacks: StreamingCallbacks,
    config?: AIConfig
): Promise<void>;

// Image processing
export async function processImageWithGemini(
    options: ImageProcessingOptions
): Promise<string>; // Returns base64

// Structured analysis
export async function analyzeImageWithGemini<T>(
    image: string,
    prompt: string,
    schema?: JSONSchema
): Promise<T>;
```

### 7.2 Prompts Registry Pattern

Each feature maintains its own prompts:

```typescript
// modules/stage/ai/prompts.ts
export const STAGE_PROMPTS = {
    SCENE_COMPOSITION: `
        You are a professional product photographer.
        Analyze the following scene specification and generate a photorealistic mockup.
        
        Scene: {sceneSpec}
        Design Asset: {designDescription}
        
        Requirements:
        - Realistic lighting and shadows
        - Proper perspective distortion
        - Natural material textures
        
        Return a photorealistic image.
    `,
    
    QUALITY_CRITIC: `
        Evaluate this mockup image for realism.
        Score from 0-100 on:
        - Lighting accuracy
        - Perspective correctness
        - Material believability
        - Shadow consistency
        
        Provide JSON response with scores and improvement suggestions.
    `,
};
```

### 7.3 Safety & Validation

```typescript
// Validate AI responses
function validateAIResponse<T>(
    response: unknown,
    schema: JSONSchema
): T | null {
    try {
        // 1. Parse if string
        const data = typeof response === 'string' 
            ? JSON.parse(response) 
            : response;
        
        // 2. Validate against schema
        if (!matchesSchema(data, schema)) {
            console.error('[AI] Response does not match schema');
            return null;
        }
        
        // 3. Sanitize content (remove potential XSS)
        return sanitize(data);
    } catch (e) {
        console.error('[AI] Validation failed:', e);
        return null;
    }
}

// Retry with exponential backoff
import pRetry from 'p-retry';

async function robustAICall<T>(
    fn: () => Promise<T>,
    options: { retries: number; onRetry?: (error: Error) => void }
): Promise<T> {
    return pRetry(fn, {
        retries: options.retries,
        minTimeout: 1000,
        maxTimeout: 30000,
        onFailedAttempt: (error) => {
            options.onRetry?.(error);
            console.warn(`[AI] Attempt ${error.attemptNumber} failed:`, error.message);
        }
    });
}
```

### 7.4 Critic Layer

The Stage module includes a quality critic:

```typescript
// modules/stage/ai/CriticAgent.ts
export async function evaluateRender(
    image: string,
    sceneSpec: SceneSpec
): Promise<QualityReport> {
    const result = await analyzeImageWithGemini<QualityReport>(
        image,
        STAGE_PROMPTS.QUALITY_CRITIC.replace('{context}', JSON.stringify(sceneSpec)),
        QUALITY_REPORT_SCHEMA
    );
    
    return {
        overallScore: result.overallScore,
        breakdown: result.breakdown,
        suggestions: result.suggestions,
        shouldRerender: result.overallScore < 70
    };
}
```

---

## 8. Performance Architecture

### 8.1 Image Memory Management

```typescript
// utils/ObjectURLManager.ts
class ObjectURLManager {
    private urls = new Map<string, string>();
    
    create(blob: Blob, key: string): string {
        // Revoke existing URL for this key
        this.revoke(key);
        
        const url = URL.createObjectURL(blob);
        this.urls.set(key, url);
        return url;
    }
    
    revoke(key: string): void {
        const url = this.urls.get(key);
        if (url) {
            URL.revokeObjectURL(url);
            this.urls.delete(key);
        }
    }
    
    revokeAll(): void {
        for (const url of this.urls.values()) {
            URL.revokeObjectURL(url);
        }
        this.urls.clear();
    }
}

export const objectURLManager = new ObjectURLManager();
```

### 8.2 Progressive Loading

```typescript
// utils/ProgressiveLoader.ts
export async function loadImageProgressively(
    url: string,
    callbacks: {
        onThumbnail: (url: string) => void;
        onFullImage: (url: string) => void;
    }
): Promise<void> {
    // 1. Load tiny thumbnail immediately
    const thumbUrl = await loadThumbnail(url, { width: 100 });
    callbacks.onThumbnail(thumbUrl);
    
    // 2. Load full image in background
    const fullUrl = await loadFullImage(url);
    callbacks.onFullImage(fullUrl);
}
```

### 8.3 Virtualization for Large Lists

```tsx
// For galleries with many items
import { useVirtualizer } from '@tanstack/react-virtual';

function OutputGallery({ outputs }: { outputs: StageOutput[] }) {
    const parentRef = useRef<HTMLDivElement>(null);
    
    const virtualizer = useVirtualizer({
        count: outputs.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 200, // Estimated item height
    });
    
    return (
        <div ref={parentRef} className="h-[600px] overflow-auto">
            <div style={{ height: virtualizer.getTotalSize() }}>
                {virtualizer.getVirtualItems().map((virtualItem) => (
                    <OutputCard
                        key={outputs[virtualItem.index].id}
                        output={outputs[virtualItem.index]}
                        style={{
                            transform: `translateY(${virtualItem.start}px)`,
                        }}
                    />
                ))}
            </div>
        </div>
    );
}
```

### 8.4 Circuit Breaker for AI Calls

```typescript
// utils/CircuitBreaker.ts
class CircuitBreaker {
    private failures = 0;
    private lastFailure = 0;
    private state: 'closed' | 'open' | 'half-open' = 'closed';
    
    constructor(
        private threshold: number = 5,
        private timeout: number = 30000
    ) {}
    
    async execute<T>(fn: () => Promise<T>): Promise<T> {
        if (this.state === 'open') {
            if (Date.now() - this.lastFailure > this.timeout) {
                this.state = 'half-open';
            } else {
                throw new Error('Circuit breaker is open');
            }
        }
        
        try {
            const result = await fn();
            this.onSuccess();
            return result;
        } catch (error) {
            this.onFailure();
            throw error;
        }
    }
    
    private onSuccess() {
        this.failures = 0;
        this.state = 'closed';
    }
    
    private onFailure() {
        this.failures++;
        this.lastFailure = Date.now();
        if (this.failures >= this.threshold) {
            this.state = 'open';
        }
    }
}
```

---

## 9. Security & Privacy

### 9.1 Local-First Defaults

- **All data stored locally** in IndexedDB
- **No telemetry** by default
- **API keys** stored in vault (encrypted at rest if browser supports)
- **Images never leave device** unless user explicitly exports

### 9.2 Secure Storage

```typescript
// API key storage in vault
interface VaultItem {
    id: string;
    scope: 'user' | 'project' | 'session';
    key: string;
    value: string; // Encrypted if supported
    createdAt: number;
    updatedAt: number;
}

// Usage
await vault.setVaultItem({
    id: 'gemini-api-key',
    scope: 'user',
    key: 'GEMINI_API_KEY',
    value: apiKey,
    createdAt: Date.now(),
    updatedAt: Date.now()
});
```

### 9.3 Input Sanitization

All user input is sanitized before:

- Storing in database
- Sending to AI
- Rendering in UI

```typescript
import DOMPurify from 'dompurify';

function sanitizeInput(input: string): string {
    return DOMPurify.sanitize(input, {
        ALLOWED_TAGS: [], // Strip all HTML
        ALLOWED_ATTR: []
    });
}
```

---

## 10. Observability

### 10.1 Event Tracing

All events include correlation IDs for tracing:

```typescript
// Events in a chain share correlationId
eventBus.emit({
    type: 'STAGE:RENDER_REQUESTED',
    correlationId: 'render-abc-123',
    // ...
});

// Later events in the same flow
eventBus.emit({
    type: 'STAGE:RENDER_COMPLETED',
    correlationId: 'render-abc-123', // Same ID
    meta: { parentEventId: originalEventId }
});
```

### 10.2 Event Log & Replay

```typescript
// Events stored in IndexedDB for debugging
await db.events.add(event);

// Export for debugging
async function exportEventLog(): Promise<string> {
    const events = await db.events
        .orderBy('ts')
        .limit(1000)
        .toArray();
    
    return JSON.stringify(events, null, 2);
}
```

### 10.3 Error Boundaries

```tsx
// Root boundary + per-tool boundary (react-error-boundary)
<ErrorBoundaryRoot>
  <QueryClientProvider client={queryClient}>
    <HashRouter>
      <TooltipProvider>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/tool/:id"
            element={
              <FeatureErrorBoundary toolId={id}>
                <ToolWorkspace />
              </FeatureErrorBoundary>
            }
          />
        </Routes>
      </TooltipProvider>
    </HashRouter>
  </QueryClientProvider>
</ErrorBoundaryRoot>
```

### 10.4 Performance Metrics

```typescript
// Track AI call performance
const startTime = performance.now();
const result = await generateWithGemini(prompt);
const duration = performance.now() - startTime;

console.log(`[Perf] AI generation took ${duration.toFixed(0)}ms`);
```

---

## 11. Future Evolution

### 11.1 What Can Become Backend

| Current Client Logic | Potential Backend Migration |
|----------------------|---------------------------|
| AI calls to Gemini | Edge function proxy with caching |
| Image processing | Cloud function for heavy ops |
| Render queue | Server-managed queue with WebSocket updates |
| Export generation | Server-side PDF/video generation |

### 11.2 Sync Strategy (Without Breaking Local-First)

```
┌─────────────┐          ┌─────────────┐          ┌─────────────┐
│   Client    │    CRDTs │   Sync      │  Store   │   Cloud     │
│  IndexedDB  │ ◄───────▶│   Layer     │◄────────▶│  Database   │
└─────────────┘          └─────────────┘          └─────────────┘

- CRDTs (Conflict-free Replicated Data Types) for automatic merge
- Local changes apply immediately (optimistic)
- Background sync when online
- Conflict resolution built into data structures
```

### 11.3 Potential Worker Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Main Thread                             │
│  React UI + Event Bus + Orchestrator                        │
└─────────────────────────────────────────────────────────────┘
         │                      │                      │
         ▼                      ▼                      ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   AI Worker     │  │  Render Worker  │  │  Export Worker  │
│ (Gemini calls)  │  │ (Canvas ops)    │  │ (PDF/ZIP gen)   │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

---

## 12. Architecture Decision Records

### ADR-001: Event-Driven Architecture

**Status**: Accepted  
**Context**: Components were tightly coupled with direct imports  
**Decision**: Adopt event bus pattern with middleware pipeline  
**Consequences**: +Decoupled modules, +Testable, -Learning curve

### ADR-002: Zustand over Redux

**Status**: Accepted  
**Context**: Redux boilerplate was slowing development  
**Decision**: Use Zustand with devtools middleware  
**Consequences**: +Less boilerplate, +Simpler mental model, -Less ecosystem

### ADR-003: Dexie for IndexedDB

**Status**: Accepted  
**Context**: Raw IndexedDB API is complex and error-prone  
**Decision**: Use Dexie wrapper with TypeScript types  
**Consequences**: +Developer experience, +Type safety, +Migrations

### ADR-004: Blob Storage for Images

**Status**: Accepted  
**Context**: Base64 images causing memory issues  
**Decision**: Store images as Blobs with reference counting  
**Consequences**: +Memory efficiency, +Deduplication, -Complexity

### ADR-005: Feature Module Isolation

**Status**: Accepted  
**Context**: Cross-feature imports creating coupling  
**Decision**: Strict module boundaries, events-only communication  
**Consequences**: +Maintainability, +Parallel development, -Initial setup

### ADR-006: UI Center Component System

**Status**: Accepted  
**Context**: Inconsistent UI across features  
**Decision**: Centralized component library with strict usage rules  
**Consequences**: +Consistency, +Accessibility, -Flexibility

---

## Appendix A: File Reference

### Key Files

| File | Purpose |
|------|---------|
| `App.tsx` | Root component, routing, providers |
| `constants.tsx` | TOOLS array, UI text, help text |
| `types.ts` | Core type definitions |
| `core/event-bus/bus.ts` | EnhancedEventBus implementation |
| `core/orchestrator/orchestrator.ts` | Event routing and handling |
| `services/db.ts` | Global Dexie database |
| `store/toolStore.ts` | Global Zustand store |
| `utils/ai.ts` | Gemini AI integration |
| `ui/index.ts` | UI Center barrel export |

### Module Entry Points

| Module | Entry Point |
|--------|-------------|
| Stage | `modules/stage/ui/StageLayout.tsx` |
| Creative Director | `modules/creative-director/ui/CreativeDirectorPage.tsx` |
| Enhancer | `modules/enhancer/EnhancerControls.tsx` |
| Upscaler | `modules/upscaler/UpscaleSettings.tsx` |

---

**End of Architecture Documentation**
