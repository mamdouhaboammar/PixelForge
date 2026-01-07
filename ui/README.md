# UI Layer

© OpenOps Studio
Created by Mamdouh Aboammar
LinkedIn: <https://www.linkedin.com/in/mamdouh-aboammar>

---

## Purpose

The UI layer provides reusable UI components, design patterns, theme tokens, and accessibility utilities for PixelForge Studio.

## Directory Structure

```
ui/
├── index.ts            # Barrel export
├── components/         # Shared UI components
│   ├── AiErrorPanel.tsx
│   ├── CodeBlock.tsx
│   ├── CopyButton.tsx
│   └── ErrorPanel.tsx
├── patterns/           # UI patterns (loading, empty states, etc.)
│   ├── LoadingStates.tsx
│   ├── EmptyState.tsx
│   ├── SkeletonLoader.tsx
│   └── index.ts
├── guardrails/         # UI safety patterns
├── shortcuts/          # Keyboard shortcuts modal
│   ├── ShortcutsModal.tsx
│   └── index.ts
└── theme/              # Design tokens and theming
    ├── tokens.ts
    ├── animations.ts
    └── index.ts
```

## Usage

```typescript
import { EmptyState, LoadingSpinner, tokens } from './ui';

// Use shared components
<EmptyState 
  icon={ImageIcon}
  title="No images yet"
  description="Upload an image to get started"
  action={<Button>Upload</Button>}
/>

// Use design tokens
const styles = {
  padding: tokens.spacing.md,
  color: tokens.colors.primary,
};
```

## Contracts

- **All shared components live in `/ui/components`**
- **Components must be accessible (ARIA, keyboard nav)**
- **Use tokens for colors, spacing, typography**
- **Components must handle loading, error, and empty states**

## Accessibility Requirements

- All interactive elements must have visible focus states
- Minimum touch target: 44x44px
- Color contrast: 4.5:1 for text, 3:1 for UI elements
- All modals must trap focus and support Escape to close

## Do / Don't

| Do | Don't |
|----|-------|
| Use tokens from `./theme/tokens.ts` | Hardcode colors/spacing |
| Include ARIA labels on interactive elements | Rely on color alone for meaning |
| Support keyboard navigation | Require mouse for core actions |
| Handle all component states | Show blank screens on loading/error |
