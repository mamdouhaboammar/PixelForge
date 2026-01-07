# Implementation Plan - PixelForge Stage & Studio Evolution

## Status: Planning 📝

This plan outlines the transformation of PixelForge from a collection of tools into a professional **AI Creative Operating System**, focusing primarily on the **PixelForge Stage** (formerly Mockup Engine).

---

## 🧱 Epic 1: Creative State & History System

**Goal:** Ensure zero data loss and multi-tasking continuity.

- [x] Define `StageVault` schema (IndexedDB + Dexie).
- [x] Implement `StageOrchestrator` for state management.
- [x] Implement Auto-save logic on scene/design changes.
- [ ] Implement Global Undo/Redo stack for Stage.
- [ ] Add "Resume Session" visual indicators in the UI.

## 🧠 Epic 5: PixelForge Stage (The Core)

**Goal:** Transform Mockup Engine into a Scene Intelligence System.

### Milestone 1: Foundations

- [x] `SceneModel` definition with lighting, camera, and material logic.
- [x] `StageEvents` bus for decoupled communication.
- [x] Basic `StageLayout` with Tabs, Viewport, and Inspector.

### Milestone 2: Target Object 2.0

- [ ] `PresetObjects.ts`: Catalog of high-quality items.
- [ ] `PromptObjectGenerator.ts`: AI logic to infer object specs from text.
- [ ] `ImageObjectAnalyzer.ts`: Detect surfaces and masks from uploaded images.

### Milestone 3: Design Input 2.0

- [ ] `DesignAnalyzer.ts`: Recognize logo vs label vs UI.
- [ ] `DesignTransformEngine.ts`: Perspective and distortion logic.

### Milestone 4: Render Pipeline

- [ ] Integrate Gemini 3 Pro for scene composition rendering.
- [ ] Implement Batch Render queue.

## 🤖 Epic 6: AI Logic & Stage Director

**Goal:** AI that thinks like a Creative Director.

- [ ] `StageDirectorAI.ts`: Proactive suggestion engine.
- [ ] `QualityCriticAI.ts`: Realism validation before/after render.

## 🧭 Epic 7: UX Infrastructure

**Goal:** Premium studio feel.

- [ ] Viewport-aware tooltips (Floating UI).
- [ ] Keyboard navigation system (Shortcuts: `N` for new scene, `Cmd+Enter` to render).
- [ ] Progressive Disclosure: Basic vs Studio modes.

---

## 🛠 Next Immediate Tasks

1. **Implement `PromptObjectGenerator.ts`** to enable the "Object via Prompt" feature.
2. **Implement `DesignAnalyzer.ts`** to intelligently categorize design assets.
3. **Wire up `InspectorPanel` sliders** to real-time `StageOrchestrator` updates.
4. **Build the `StageDirectorAI`** for immediate feedback on scene composition.
