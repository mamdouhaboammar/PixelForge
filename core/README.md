# Core Layer

© OpenOps Studio
Created by Mamdouh Aboammar
LinkedIn: <https://www.linkedin.com/in/mamdouh-aboammar>

---

## Purpose

The core layer provides foundational infrastructure for PixelForge Studio including event-driven architecture, state orchestration, keyboard shortcuts, and error handling.

## Directory Structure

```
core/
├── EventBus.ts           # Central event bus for cross-module communication
├── EventStore.ts         # Event history for replay and debugging
├── EventTypes.ts         # Typed event definitions
├── SessionManager.ts     # Session state management
├── EngineMetrics.ts      # Performance metrics collection
├── GeminiObserver.ts     # AI operation monitoring
├── initializeCores.v2.ts # Module initialization
├── event-bus/            # Enhanced event bus implementation
├── orchestrator/         # State orchestration and effects
├── command-palette/      # Command palette (kbar) integration
├── shortcuts/            # Keyboard shortcut management
├── storage/              # Persistent storage abstraction
└── errors/               # Error handling and reporting
```

## Event System

All cross-module communication uses typed events:

```typescript
import { eventBus } from './core/EventBus';
import { EVENTS } from './core/EventTypes';

// Emit an event
eventBus.emit({
  type: EVENTS.AI_COMPLETED,
  source: 'upscaler',
  payload: { result },
  meta: { correlationId },
});

// Subscribe to events
eventBus.on('AI:*', (event) => {
  console.log('AI event:', event);
});
```

## Contracts

- **Events are the primary communication method** between modules
- **Event types must be defined in EventTypes.ts**
- **All events must have `type`, `source`, and `payload`**
- **State changes should go through orchestrator effects**

## Do / Don't

| Do | Don't |
|----|-------|
| Use `eventBus.emit()` for cross-module communication | Import modules directly for communication |
| Define event types in `EventTypes.ts` | Create ad-hoc event types |
| Use orchestrator for complex state changes | Manage state in individual components |
| Handle errors via error boundary system | Let errors bubble up unhandled |

## Failure Modes

| Error | Cause | Resolution |
|-------|-------|------------|
| Event not received | Missing subscription | Check event type spelling |
| Infinite loops | Circular event chains | Break the cycle in handler |
| State desync | Missing event emission | Ensure all state changes emit events |
