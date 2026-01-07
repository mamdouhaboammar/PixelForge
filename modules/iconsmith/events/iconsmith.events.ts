/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export const ICONSMITH_EVENTS = {
  // Generation lifecycle
  GENERATE_REQUESTED: 'iconsmith:generate:requested',
  GENERATE_STARTED: 'iconsmith:generate:started',
  GENERATE_PROGRESS: 'iconsmith:generate:progress',
  GENERATE_COMPLETED: 'iconsmith:generate:completed',
  GENERATE_FAILED: 'iconsmith:generate:failed',
  GENERATE_CANCELLED: 'iconsmith:generate:cancelled',

  // Refinement lifecycle
  REFINE_REQUESTED: 'iconsmith:refine:requested',
  REFINE_STARTED: 'iconsmith:refine:started',
  REFINE_COMPLETED: 'iconsmith:refine:completed',
  REFINE_FAILED: 'iconsmith:refine:failed',
  REFINE_CANCELLED: 'iconsmith:refine:cancelled',

  // Export events
  EXPORT_REQUESTED: 'iconsmith:export:requested',
  EXPORT_COMPLETED: 'iconsmith:export:completed',
  EXPORT_FAILED: 'iconsmith:export:failed',

  // History events
  HISTORY_LOADED: 'iconsmith:history:loaded',
  HISTORY_RESTORED: 'iconsmith:history:restored',
  HISTORY_CLEARED: 'iconsmith:history:cleared',
} as const;

export type IconsmithEventType = typeof ICONSMITH_EVENTS[keyof typeof ICONSMITH_EVENTS];
