# PixelForge Studio - Agent Configuration

> **Purpose**: This file provides strict rules, coding standards, and workflow guidance for AI coding agents working on the PixelForge Studio codebase.
>
> **Last Updated**: 2026-01-03

---

## Table of Contents

1. [Purpose & Scope](#1-purpose--scope)
2. [Role & Boundaries](#2-role--boundaries)
3. [Architecture Rules](#3-architecture-rules)
4. [Coding Standards](#4-coding-standards)
5. [Feature Implementation Workflow](#5-feature-implementation-workflow)
6. [Adding New Tool Modules](#6-adding-new-tool-modules)
7. [Dependency Policy](#7-dependency-policy)
8. [Data & Storage Rules](#8-data--storage-rules)
9. [AI Integration Rules](#9-ai-integration-rules)
10. [UI/UX/CRX Rules](#10-uiuxcrx-rules)
11. [Testing & QA Gates](#11-testing--qa-gates)
12. [PR Checklist](#12-pr-checklist)
13. [Anti-Patterns List](#13-anti-patterns-list-never-again)
14. [Error System](#14-error-system)

---

## 1. Purpose & Scope

### What is PixelForge Studio?

PixelForge Studio is an AI-powered creative operating system for image generation, enhancement, and mockup creation. It provides professional-grade tools for:

- **Smart Upscaler**: AI-powered image upscaling with quality analysis
- **Image Enhancer**: Lighting, color, and texture improvements
- **PixelForge Stage**: Scene composer and mockup intelligence system
- **Creative Director**: Moodboard and storyboard generation
- **Reference Generator**: Style-based variations
- **Prompt to Image**: Text-to-image generation

### Technology Stack

| Layer | Technology |
|-------|------------|
| Build | Vite |
| Framework | React 19 |
| Language | TypeScript (strict) |
| State | Zustand + Immer |
| Data Fetching | TanStack React Query |
| Persistence | Dexie (IndexedDB) |
| AI | Vercel AI SDK + Google Gemini 3 Pro |
| Styling | Tailwind CSS |
| Icons | lucide-react |
| Routing | react-router-dom (HashRouter) |

### Scope of Agent

This agent is authorized to:

- Implement features within the existing architecture
- Fix bugs and improve performance
- Add new tool modules following the established patterns
- Update documentation

---

## 2. Role & Boundaries

### ✅ What the Agent CAN Do

- Create new files in `modules/`, `ui/`, `hooks/`, `utils/`
- Modify existing components following the architecture
- Add new event types and handlers
- Create new Zustand stores for features
- Add Dexie tables with migrations
- Install vetted dependencies (see [Dependency Policy](#7-dependency-policy))
- Write and update tests
- Generate AI prompts and integrate with Gemini

### 🚫 What the Agent MUST NEVER Do

| Forbidden Action | Reason |
|------------------|--------|
| Create god-files (>400 lines) | Violates modularity |
| Use raw `<input>`, `<button>` outside UI Center | UI inconsistency |
| Import between unrelated features | Creates coupling |
| Store base64 images directly in state | Memory explosion |
| Hardcode API keys | Security violation |
| Skip TypeScript strict mode | Type safety is non-negotiable |
| Delete IndexedDB data without confirmation | Data loss |
| Emit events without type definitions | Event chaos |
| Use `any` type excessively | Type safety violation |
| Bypass the orchestrator for cross-feature communication | Architecture violation |

### Permission Requirements

These actions require explicit human approval:

- Adding new npm dependencies
- Modifying database schemas
- Changing event bus core logic
- Altering the orchestrator pipeline
- Removing existing features

---

## 3. Architecture Rules

### 3.1 Modular Features

Each feature lives in its own directory under `modules/`:

```
modules/{feature-name}/
├── ai/                 # AI services and prompts
├── core/               # Types, constants, events
├── events/             # Event handlers and registration
├── hooks/              # React hooks for the feature
├── store/              # Zustand store (if needed)
├── ui/                 # React components
├── vault/              # Dexie persistence (if needed)
└── index.ts            # Feature barrel export
```

### 3.2 Orchestrator Pattern

Features register handlers with the orchestrator, not directly with the event bus.

**DO:**

```typescript
// modules/my-feature/events/myfeature.register.ts
import { createFeatureRegistrar } from '../../../core/orchestrator';
import { MyFeatureEventType } from '../core/MyFeatureEvents';
import { handleSomething } from './myfeature.handlers';

export function registerMyFeature(): () => void {
    const registrar = createFeatureRegistrar('my-feature');
    registrar.on(MyFeatureEventType.SOMETHING_REQUESTED, handleSomething);
    return () => registrar.unregister();
}
```

**DON'T:**

```typescript
// ❌ Direct event bus subscription in components
eventBus.on('SOMETHING', handler);
```

### 3.3 Event Bus Rules

1. **All events must be typed** in `{feature}/core/{Feature}Events.ts`
2. **Events follow the pattern**: `{CHANNEL}:{ACTION}` (e.g., `STAGE:RENDER_REQUESTED`)
3. **UI emits events only** - never performs side effects
4. **Orchestrator routes** - decides what handlers run
5. **Handlers execute logic** - call AI services, update stores, persist data

```typescript
// Event type definition
export const MyFeatureEventType = {
    ACTION_REQUESTED: 'MYFEATURE:ACTION_REQUESTED',
    ACTION_COMPLETED: 'MYFEATURE:ACTION_COMPLETED',
    ACTION_FAILED: 'MYFEATURE:ACTION_FAILED',
} as const;

// Event payload types
export interface ActionRequestedPayload {
    sceneId: string;
    action: string;
}
```

### 3.4 UI Center Rule (CRITICAL)

> **Only use wrapped UI components from `ui/` directory. Never use raw HTML form elements in feature components.**

**DO:**

```tsx
import { Button, TextField, Card } from '@/ui';

<TextField
    label="Scene Name"
    value={name}
    onChange={setName}
    helperText="Enter a descriptive name"
/>
```

**DON'T:**

```tsx
// ❌ Raw HTML
<input type="text" className="border p-2" />
<button className="bg-blue-500">Save</button>
```

**UI Center Exports:**

- `Button` - All button variants
- `TextField` - Text input with label, helper, error
- `Textarea` - Multi-line input
- `Card` - Container with variants
- `Modal` - Dialogs and overlays
- `Badge` - Status indicators
- `EmptyState` - Empty content placeholders
- `LoadingState` - Loading indicators

---

## 4. Coding Standards

### 4.1 TypeScript Strictness

```json
// tsconfig.json (expected settings)
{
    "compilerOptions": {
        "strict": true,
        "noImplicitAny": true,
        "strictNullChecks": true,
        "noUnusedLocals": true,
        "noUnusedParameters": true
    }
}
```

### 4.2 File Size Limits

| File Type | Max Lines | Action if Exceeded |
|-----------|-----------|-------------------|
| Component | 200 | Extract sub-components |
| Store | 300 | Split into slices |
| Service | 250 | Extract helper functions |
| Hook | 150 | Compose smaller hooks |
| Types | 400 | Split by domain |

### 4.3 Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Components | PascalCase | `StageLayout.tsx` |
| Hooks | camelCase with `use` prefix | `useStageStore.ts` |
| Event types | SCREAMING_SNAKE_CASE | `RENDER_REQUESTED` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_OUTPUTS` |
| Zustand stores | `use{Feature}Store` | `useStageStore` |
| Handlers | `handle{Event}` | `handleRenderRequested` |
| Services | `{action}{Resource}` | `generateMockup` |
| CSS files | Same as component | `StageLayout.css` |

### 4.4 Import Order

```typescript
// 1. React and framework
import React, { useState, useEffect } from 'react';

// 2. Third-party libraries
import { create } from 'zustand';
import { useMutation } from '@tanstack/react-query';

// 3. Core utilities and types
import type { AppEvent } from '@/core/event-bus/types';
import { eventBus } from '@/core/event-bus';

// 4. UI components
import { Button, TextField } from '@/ui';

// 5. Feature-specific imports (relative)
import { useStageStore } from '../store';
import { StageEventType } from '../core/StageEvents';
```

### 4.5 Component Structure

```tsx
/**
 * ComponentName - Brief description
 * 
 * @description More detailed explanation if needed
 */
interface ComponentNameProps {
    // Props with JSDoc comments
    /** The scene identifier */
    sceneId: string;
    /** Callback when action completes */
    onComplete?: () => void;
}

export const ComponentName: React.FC<ComponentNameProps> = ({
    sceneId,
    onComplete,
}) => {
    // 1. Hooks (state, context, custom hooks)
    const [loading, setLoading] = useState(false);
    const store = useStageStore();
    
    // 2. Derived values / memos
    const scene = store.scenes[sceneId];
    
    // 3. Effects
    useEffect(() => {
        // Side effects here
    }, [sceneId]);
    
    // 4. Handlers
    const handleClick = useCallback(() => {
        // Handler logic
    }, []);
    
    // 5. Early returns (loading, error, empty states)
    if (!scene) return <EmptyState />;
    
    // 6. Main render
    return (
        <div className="...">
            {/* JSX */}
        </div>
    );
};
```

---

## 5. Feature Implementation Workflow

### Step-by-Step Guide

1. **Define Types** (`modules/{feature}/core/types.ts`)
   - Create interfaces for all data structures
   - Export from barrel file

2. **Define Events** (`modules/{feature}/core/{Feature}Events.ts`)
   - Create event type constants
   - Define payload interfaces
   - Create typed event factory

3. **Create Store** (`modules/{feature}/store/{feature}.store.ts`)
   - Use Zustand with devtools middleware
   - Define state interface and actions
   - Create selector hooks

4. **Create Vault** (`modules/{feature}/vault/{Feature}Vault.ts`)
   - Extend Dexie for persistence
   - Define tables and indices
   - Handle migrations

5. **Implement Handlers** (`modules/{feature}/events/{feature}.handlers.ts`)
   - Pure functions that receive event and context
   - Call services, update stores, persist data

6. **Register Feature** (`modules/{feature}/events/{feature}.register.ts`)
   - Use `createFeatureRegistrar`
   - Register all handlers
   - Export unregister function

7. **Create UI Components** (`modules/{feature}/ui/`)
   - Use UI Center components
   - Emit events, don't perform side effects
   - Follow component structure guidelines

8. **Add to Orchestrator** (`hooks/useOrchestrator.ts`)
   - Import and call register function
   - Add to features list

---

## 6. Adding New Tool Modules

### Pre-flight Checks

- [ ] Tool has unique ID in `ToolId` type
- [ ] Tool added to `TOOLS` array in `constants.tsx`
- [ ] Tool has icon from lucide-react
- [ ] Tool has i18n text (en + ar)

### Directory Structure

```
modules/{tool-name}/
├── ai/
│   └── {ToolName}Intelligence.ts    # AI service functions
├── core/
│   ├── types.ts                     # Tool-specific types
│   └── {ToolName}Events.ts          # Event definitions
├── events/
│   ├── {tool-name}.handlers.ts      # Event handlers
│   └── {tool-name}.register.ts      # Feature registration
├── store/
│   ├── {tool-name}.store.ts         # Zustand store
│   └── selectors.ts                 # Derived state selectors
├── ui/
│   ├── {ToolName}Layout.tsx         # Main layout component
│   └── ...                          # Other UI components
├── vault/
│   └── {ToolName}Vault.ts           # Dexie persistence
└── index.ts                         # Barrel export
```

### Integration Checklist

- [ ] Types exported from `core/types.ts`
- [ ] Events defined and exported
- [ ] Store created with devtools
- [ ] Vault created with migration
- [ ] Handlers implemented for all events
- [ ] Feature registered in `useOrchestrator`
- [ ] Route added in `App.tsx`
- [ ] Tool appears in dashboard

---

## 7. Dependency Policy

### Approved Dependencies (No Permission Needed)

| Category | Libraries |
|----------|-----------|
| UI Utilities | `clsx`, `class-variance-authority` |
| Date | `date-fns` |
| Forms | `react-hook-form`, `zod` |
| Animation | `framer-motion` |
| Data | `immer`, `zustand` |
| Testing | `vitest`, `@testing-library/*` |

### Requires Approval

- Any new database library
- Any new AI/ML library
- Any library > 50KB gzipped
- Any library with native dependencies
- Any library last updated > 1 year ago

### Forbidden

- jQuery or jQuery plugins
- Moment.js (use date-fns)
- Deprecated React patterns (class components for new code)
- Multiple state management libraries
- Competing styling solutions

---

## 8. Data & Storage Rules

### 8.1 IndexedDB via Dexie Only

All persistence uses Dexie. Never use raw IndexedDB API.

```typescript
// ✅ Correct
import { vault } from '../vault/StageVault';
await vault.saveScene(scene);

// ❌ Wrong
indexedDB.open('mydb');
```

### 8.2 Schema Migrations

Always version your schemas:

```typescript
class MyVault extends Dexie {
    constructor() {
        super('MyVault');
        
        // Version 1
        this.version(1).stores({
            items: 'id, createdAt'
        });
        
        // Version 2 - Add new field
        this.version(2).stores({
            items: 'id, createdAt, status'
        }).upgrade(async (tx) => {
            // Migration logic
            await tx.table('items').toCollection().modify(item => {
                item.status = 'active';
            });
        });
    }
}
```

### 8.3 Image Storage Strategy

Images are expensive. Follow this hierarchy:

1. **Object URLs** for in-memory display (revoke when done!)
2. **Blob storage** in IndexedDB for persistence
3. **Base64** only for small thumbnails (<10KB)
4. **Never** store full images in Zustand state

```typescript
// ✅ Correct: Store blob reference
await vault.saveAsset(asset, imageBlob);

// Later, create object URL for display
const url = URL.createObjectURL(blob);
// ... use url ...
URL.revokeObjectURL(url); // CRITICAL: Always revoke

// ❌ Wrong: Store base64 in state
setState({ image: base64String }); // Memory explosion!
```

### 8.4 History & Snapshots

- Auto-save on significant changes
- Keep max 50 history entries per entity
- Prune old entries automatically
- Store minimal diff, not full state

---

## 9. AI Integration Rules

### 9.1 Use Vercel AI SDK

All AI calls go through `utils/ai.ts`:

```typescript
import { generateWithGemini, processImageWithGemini, GEMINI_MODELS } from '@/utils/ai';
```

### 9.2 Model Selection

| Use Case | Model |
|----------|-------|
| Fast analysis, text | `GEMINI_MODELS.FLASH` |
| Deep analysis, creative | `GEMINI_MODELS.PRO` |
| Image generation/editing | `GEMINI_MODELS.IMAGE` |

### 9.3 Structured JSON Outputs

Always request structured responses for programmatic use:

```typescript
// Define expected schema
const schema = {
    analysis: { type: 'object', properties: {...} }
};

// Request structured output
const result = await analyzeImageWithGemini<AnalysisResult>(
    image,
    'Analyze this image for quality issues',
    schema
);
```

### 9.4 Validation & Retries

```typescript
import pRetry from 'p-retry';

const result = await pRetry(
    async () => {
        const response = await generateWithGemini(prompt);
        // Validate response
        if (!isValidResponse(response)) {
            throw new Error('Invalid response format');
        }
        return response;
    },
    { retries: 3, minTimeout: 1000 }
);
```

### 9.5 Error UX

Never show raw AI errors to users:

```typescript
try {
    const result = await generateWithGemini(prompt);
} catch (error) {
    // Log raw error for debugging
    console.error('[AI:Generate] Raw error:', error);
    
    // Show user-friendly message
    toast.error('Generation failed. Please try again.');
    
    // Emit failure event for tracking
    eventBus.emit({
        type: 'AI:GENERATION_FAILED',
        channel: 'AI',
        source: 'engine',
        payload: { prompt, error: (error as Error).message }
    });
}
```

---

## 10. UI/UX/CRX Rules

### 10.1 Contrast Requirements (WCAG 2.2)

| Element | Minimum Ratio |
|---------|---------------|
| Body text | 4.5:1 |
| Large text (>18px) | 3:1 |
| UI components | 3:1 |
| Focus indicators | 3:1 |

### 10.2 Interactive Element States

Every interactive element MUST have:

- `default` - Normal state
- `hover` - Mouse over
- `active` - Being clicked
- `focus` - Keyboard focus (visible ring)
- `disabled` - Not interactive

### 10.3 Touch Targets

Minimum size: `44×44px` for touch targets.

### 10.4 Loading States

Always show feedback within 100-200ms:

```tsx
<Button
    onClick={handleClick}
    loading={isLoading}
    loadingText="Generating..."
>
    Generate
</Button>
```

### 10.5 Empty States

Never show blank screens:

```tsx
import { EmptyState } from '@/ui';

{outputs.length === 0 ? (
    <EmptyState
        icon={<ImageIcon />}
        title="No outputs yet"
        description="Generate your first mockup to see it here"
        action={<Button onClick={handleGenerate}>Generate Now</Button>}
    />
) : (
    <OutputGallery outputs={outputs} />
)}
```

### 10.6 Keyboard Navigation

- All actions accessible via keyboard
- Logical tab order
- Shortcuts documented in `ShortcutsModal`
- Escape closes modals/panels

### 10.7 RTL Support

All layouts must work in RTL mode (Arabic):

- Use logical properties (`margin-inline-start` not `margin-left`)
- Flip directional icons
- Test in both directions

---

## 11. Testing & QA Gates

### 11.1 Unit Tests

```typescript
// Feature logic tests
describe('StageStore', () => {
    it('should create a scene with default values', () => {
        const { result } = renderHook(() => useStageStore());
        result.current.createScene('Test Scene');
        expect(Object.keys(result.current.scenes)).toHaveLength(1);
    });
});
```

### 11.2 Integration Tests

```typescript
// Event flow tests
describe('Stage Event Flow', () => {
    it('should emit RENDER_COMPLETED after successful render', async () => {
        const events: AppEvent[] = [];
        eventBus.onAll(e => events.push(e));
        
        // Trigger render
        eventBus.emit({
            type: StageEventType.RENDER_REQUESTED,
            channel: 'STAGE',
            source: 'ui',
            payload: { sceneId: 'test' }
        });
        
        await waitFor(() => {
            expect(events.some(e => e.type === StageEventType.RENDER_COMPLETED)).toBe(true);
        });
    });
});
```

### 11.3 Pre-Commit Checks

```bash
# Must pass before committing
npm run test        # Unit tests
npm run build       # TypeScript compilation
npm run lint        # ESLint (when configured)
```

### 11.4 Accessibility Checks

- [ ] All images have alt text
- [ ] Form inputs have labels
- [ ] Contrast ratios pass
- [ ] Keyboard navigation works
- [ ] Focus visible on all interactive elements

### 11.5 Manual QA Checklist

- [ ] Test happy path
- [ ] Test error states
- [ ] Test empty states
- [ ] Test loading states
- [ ] Test in English and Arabic
- [ ] Test keyboard-only navigation
- [ ] Test with slow network (throttle)

---

## 12. PR Checklist

Before submitting a PR, ensure:

### Code Quality

- [ ] No TypeScript errors (`npm run build`)
- [ ] No console.log statements (use proper logging)
- [ ] No hardcoded strings (use i18n or constants)
- [ ] File sizes within limits
- [ ] Import order correct

### Architecture

- [ ] No god-files created
- [ ] No cross-feature imports
- [ ] Events properly typed
- [ ] UI Center components used
- [ ] Proper error handling

### Data

- [ ] No base64 in state
- [ ] Object URLs revoked
- [ ] IndexedDB migrations added
- [ ] Snapshots/history updated

### Testing

- [ ] Unit tests pass
- [ ] Integration tests pass (if applicable)
- [ ] Manual testing complete

### Documentation

- [ ] JSDoc comments on public APIs
- [ ] README updated (if needed)
- [ ] Type definitions exported

---

## 13. Anti-Patterns List (Never Again)

### 🚫 The God File

**Symptom**: Single file with 1000+ lines handling everything.
**Fix**: Split into orchestrator + sub-modules. Max 400 lines per file.

### 🚫 Direct Cross-Feature Imports

**Symptom**: `import { something } from '../other-feature/...'`
**Fix**: Communicate via events through the orchestrator.

### 🚫 Raw UI Components

**Symptom**: `<input className="...">` in feature code.
**Fix**: Always use `import { TextField } from '@/ui'`.

### 🚫 Base64 in State

**Symptom**: `const [image, setImage] = useState(base64String)`
**Fix**: Use Object URLs in state, Blobs in IndexedDB.

### 🚫 Untyped Events

**Symptom**: `eventBus.emit({ type: 'SOMETHING' })` without type definition.
**Fix**: Define all events in `{Feature}Events.ts` with payload types.

### 🚫 Effect-Performing Components

**Symptom**: Component directly calls AI service and updates database.
**Fix**: Emit event → Handler performs side effects → Update state.

### 🚫 Orphan Object URLs

**Symptom**: `URL.createObjectURL(blob)` without corresponding revoke.
**Fix**: Always track and revoke in cleanup or use `ObjectURLManager`.

### 🚫 Silent Failures

**Symptom**: `catch (e) { console.log(e) }` with no user feedback.
**Fix**: Show toast/error state + emit failure event + log properly.

### 🚫 Massive Inline Styles

**Symptom**: `style={{ padding: '8px', margin: '16px', ... }}` everywhere.
**Fix**: Use Tailwind classes or CSS modules.

### 🚫 Missing Loading States

**Symptom**: Button clicks with no feedback for 2+ seconds.
**Fix**: Show loading indicator within 100ms.

---

## 14. Error System

- **Boundaries**: Use `ErrorBoundaryRoot` for the app shell and `FeatureErrorBoundary` for each tool/screen; legacy `GlobalErrorBoundary` is deprecated.
- **Reporting**: Call `createErrorReport` (in `src/core/errors`) when catching non-boundary errors; it normalizes stack traces, infers likely components, and attaches the last ~150 events.
- **Redaction**: Always run payloads through `redactSensitiveData` before persisting/sharing; no API keys, tokens, or base64 blobs are stored.
- **Event replay**: Access `getRecentEvents`/`exportReplay({ limit, channels })` from the error context collector for investigations; buffer size capped at 500.
- **Exports**: Use `buildHumanReadableReport`, `buildJsonReport`, and `buildAIPrompt` for copy/export flows; AI prompt accepts pasted component code when runtime loading is impossible.
- **Storage**: `error.store` keeps the last 20 reports in memory and optionally Dexie (dev only). Never persist error blobs/images—store IDs or sizes only.

---

## Quick Reference

### Event Emission Pattern

```typescript
eventBus.emit({
    type: 'CHANNEL:ACTION_REQUESTED',
    channel: 'CHANNEL',
    source: 'ui',           // 'ui' | 'orchestrator' | 'engine' | 'system'
    payload: { ... },
    meta: { priority: 'normal' }
});
```

### Store Creation Pattern

```typescript
export const useMyStore = create<State & Actions>()(
    devtools(
        subscribeWithSelector((set, get) => ({
            // state
            items: {},
            loading: false,
            
            // actions
            addItem: (item) => set(state => ({
                items: { ...state.items, [item.id]: item }
            }), false, 'addItem'),
        })),
        { name: 'MyStore' }
    )
);
```

### Vault Creation Pattern

```typescript
class MyVault extends Dexie {
    items!: Table<MyItem>;
    
    constructor() {
        super('MyVault');
        this.version(1).stores({
            items: 'id, createdAt, *tags'
        });
    }
}

export const vault = new MyVault();
```

---

**End of Agent Configuration**
