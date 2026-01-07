/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Theme Exports
 * 
 * Central export point for all theme-related utilities.
 */

export { tokens, getToken, cssVar } from './tokens';
export type { Tokens, ColorToken, SpacingToken, RadiusToken, ShadowToken } from './tokens';

// Re-export commonly used values for convenience
import { tokens } from './tokens';

/**
 * Common style patterns for consistent implementation
 */
export const stylePatterns = {
    // Focus ring style (use with Tailwind's focus-visible:)
    focusRing: `focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-ring-offset)]`,

    // Transition pattern for interactive elements
    transition: 'transition-all duration-200 ease-out',

    // Disabled styles
    disabled: 'opacity-50 cursor-not-allowed pointer-events-none',

    // Card base
    card: 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-sm',

    // Input base
    input: `
        w-full px-4 py-2.5 
        bg-[var(--bg-surface)] 
        border border-[var(--border-default)] 
        rounded-lg 
        text-[var(--text-primary)] 
        placeholder:text-[var(--text-muted)]
        focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] focus:border-transparent
        disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-disabled)] disabled:cursor-not-allowed
    `.replace(/\s+/g, ' ').trim(),

    // Label style
    label: 'block text-sm font-medium text-[var(--text-secondary)] mb-1.5',

    // Helper text
    helperText: 'text-sm text-[var(--text-muted)] mt-1.5',

    // Error text
    errorText: 'text-sm text-[var(--text-error)] mt-1.5',
};

/**
 * CSS variable references for use in style props
 */
export const cssVars = {
    // Backgrounds
    bgCanvas: 'var(--bg-canvas)',
    bgSurface: 'var(--bg-surface)',
    bgMuted: 'var(--bg-muted)',
    bgInverse: 'var(--bg-inverse)',

    // Text
    textPrimary: 'var(--text-primary)',
    textSecondary: 'var(--text-secondary)',
    textMuted: 'var(--text-muted)',
    textInverse: 'var(--text-inverse)',
    textError: 'var(--text-error)',
    textSuccess: 'var(--text-success)',

    // Borders
    borderSubtle: 'var(--border-subtle)',
    borderDefault: 'var(--border-default)',
    borderFocus: 'var(--border-focus)',
    borderError: 'var(--border-error)',

    // Interactive
    primaryDefault: 'var(--interactive-primary)',
    primaryHover: 'var(--interactive-primary-hover)',

    // Focus
    focusRing: 'var(--focus-ring)',

    // Shadows
    shadowSm: 'var(--shadow-sm)',
    shadowMd: 'var(--shadow-md)',
    shadowLg: 'var(--shadow-lg)',
};

export default tokens;
