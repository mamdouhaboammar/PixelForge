# Stage2 - Simple Canvas Editor

A clean, fast, reliable mini-canvas for PixelForge Studio. Rebuilt from scratch with simplicity and performance in mind.

## Features

- **Objects**: Text, Image, Shape (Rectangle, Circle, Line), Icon (SVG)
- **Manipulation**: Select, Drag (60fps), Resize with handles
- **History**: Undo/Redo with 50-state limit
- **Persistence**: Auto-save drafts + Manual versioning (IndexedDB via Dexie)
- **Export**: PNG, JSON scene
- **Keyboard**: Cmd+Z (undo), Cmd+Shift+Z (redo), Delete, Escape

## Architecture

```
/modules/stage2/
  /engine/           # Pure state logic
    stage2.types.ts  # Type definitions
    stage2.state.ts  # Reducer + selectors
    stage2.commands.ts # Action creators
    stage2.history.ts  # Undo/redo hook
    stage2.export.ts   # PNG/JSON export
    stage2.snap.ts     # Snap guides
  /persistence/      # IndexedDB layer
    stage2.vault.ts  # Dexie operations
  /orchestrator/     # Main controller
    stage2.orchestrator.ts
  /ui/               # React components
    Stage2View.tsx   # Main container
    Stage2TopBar.tsx # Toolbar
    Stage2LeftBar.tsx # Object palette
    Stage2Canvas.tsx # Konva canvas
    Stage2Inspector.tsx # Property panel
    Stage2EmptyState.tsx # Empty prompt
  /__tests__/        # Unit tests
```

## Tech Stack

- **Canvas**: [react-konva](https://konvajs.org/docs/react/) - Declarative canvas with Transformer
- **State**: Pure reducer + useReducer pattern
- **Persistence**: Dexie (IndexedDB wrapper)
- **Styling**: CSS Modules

## Usage

```tsx
import { Stage2View } from './modules/stage2';

function App() {
  return <Stage2View />;
}
```

## Testing

```bash
npm run test -- modules/stage2
```

## Deferred to v2

- Rotation support
- SVG export
- Multi-select
- Copy/paste
- Advanced snap (spacing guides)
