/**
 * Stage2 - Simplified Canvas Editor
 * 
 * A clean, fast, reliable mini-canvas with export + history + persistence.
 * Built with react-konva for simplicity and performance.
 */

// Types
export * from './engine/stage2.types';

// Engine
export { stage2Reducer, createInitialState } from './engine/stage2.state';
export * from './engine/stage2.commands';
export { useStage2History } from './engine/stage2.history';
export { exportToPng, exportToJson, importFromJson } from './engine/stage2.export';

// UI
export { Stage2View } from './ui/Stage2View';

// Persistence
export { stage2Vault } from './persistence/stage2.vault';
