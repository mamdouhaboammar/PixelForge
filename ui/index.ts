/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Main Export
 * 
 * THIS IS THE ONLY FILE YOU SHOULD IMPORT FROM.
 * 
 * Usage:
 * ```tsx
 * import { TextField, Button, EmptyState, tokens } from '@/ui';
 * ```
 */

// ============================================
// Theme & Tokens
// ============================================
export * from './theme';

// ============================================
// Components
// ============================================
export * from './components';

// ============================================
// Patterns
// ============================================
export * from './patterns';

// ============================================
// Re-export common types
// ============================================
export type {
    // Components
    TextFieldProps,
    TextareaProps,
    ButtonProps,
    ButtonVariant,
    ButtonSize,
    BadgeProps,
    BadgeVariant,
    BadgeSize,
    CardProps,
    CardVariant,
    ModalProps,
} from './components';

export type {
    // Patterns
    EmptyStateProps,
    DisabledReasonProps,
    DisabledReasonType,
    LoadingStateProps,
} from './patterns';
