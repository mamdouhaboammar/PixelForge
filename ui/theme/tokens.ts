/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Semantic Design Tokens
 * 
 * This is the SINGLE SOURCE OF TRUTH for all UI design decisions.
 * All colors, spacing, typography, and other visual properties
 * MUST be defined here and nowhere else.
 * 
 * Rules:
 * 1. Tokens are SEMANTIC, not visual (bg.surface, not #ffffff)
 * 2. All colors must guarantee WCAG AA contrast (4.5:1 for text)
 * 3. Never use raw hex colors in components - use tokens
 */

// ============================================
// Color Palette (Base)
// ============================================

const palette = {
    // Slate scale for neutrals
    slate: {
        50: '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
        600: '#475569',
        700: '#334155',
        800: '#1e293b',
        900: '#0f172a',
        950: '#020617',
    },
    // Primary (Blue)
    primary: {
        50: '#eff6ff',
        100: '#dbeafe',
        200: '#bfdbfe',
        300: '#93c5fd',
        400: '#60a5fa',
        500: '#3b82f6',
        600: '#2563eb',
        700: '#1d4ed8',
        800: '#1e40af',
        900: '#1e3a8a',
    },
    // Accent (Violet/Purple)
    accent: {
        50: '#f5f3ff',
        100: '#ede9fe',
        200: '#ddd6fe',
        300: '#c4b5fd',
        400: '#a78bfa',
        500: '#8b5cf6',
        600: '#7c3aed',
        700: '#6d28d9',
        800: '#5b21b6',
        900: '#4c1d95',
    },
    // Semantic states
    success: {
        50: '#f0fdf4',
        100: '#dcfce7',
        500: '#22c55e',
        600: '#16a34a',
        700: '#15803d',
    },
    warning: {
        50: '#fffbeb',
        100: '#fef3c7',
        500: '#f59e0b',
        600: '#d97706',
        700: '#b45309',
    },
    error: {
        50: '#fef2f2',
        100: '#fee2e2',
        500: '#ef4444',
        600: '#dc2626',
        700: '#b91c1c',
    },
    info: {
        50: '#eff6ff',
        100: '#dbeafe',
        500: '#3b82f6',
        600: '#2563eb',
        700: '#1d4ed8',
    },
} as const;

// ============================================
// Semantic Tokens
// ============================================

export const tokens = {
    // Background colors
    bg: {
        canvas: palette.slate[50],      // Page background
        surface: '#ffffff',              // Cards, panels
        elevated: '#ffffff',             // Modals, popovers
        muted: palette.slate[100],       // Subtle backgrounds
        subtle: palette.slate[50],       // Very subtle backgrounds
        inverse: palette.slate[900],     // Dark backgrounds
        // Interactive backgrounds
        primaryHover: palette.primary[50],
        primaryActive: palette.primary[100],
        accentHover: palette.accent[50],
        accentActive: palette.accent[100],
        // State backgrounds
        error: palette.error[50],
        success: palette.success[50],
        warning: palette.warning[50],
        info: palette.info[50],
    },

    // Text colors
    text: {
        primary: palette.slate[900],     // Main text - high contrast
        secondary: palette.slate[700],   // Secondary text
        muted: palette.slate[500],       // Muted/helper text
        disabled: palette.slate[400],    // Disabled text
        inverse: '#ffffff',              // Text on dark backgrounds
        // Semantic text
        error: palette.error[600],
        success: palette.success[600],
        warning: palette.warning[700],
        info: palette.info[600],
        // Link colors
        link: palette.primary[600],
        linkHover: palette.primary[700],
    },

    // Border colors
    border: {
        subtle: palette.slate[200],      // Subtle borders
        default: palette.slate[300],     // Default borders
        strong: palette.slate[400],      // Strong borders
        focus: palette.primary[500],     // Focus ring
        // State borders
        error: palette.error[500],
        success: palette.success[500],
        warning: palette.warning[500],
    },

    // Interactive colors (buttons, links)
    interactive: {
        primary: {
            default: palette.primary[600],
            hover: palette.primary[700],
            active: palette.primary[800],
            disabled: palette.slate[300],
            text: '#ffffff',
        },
        secondary: {
            default: '#ffffff',
            hover: palette.slate[50],
            active: palette.slate[100],
            disabled: palette.slate[100],
            text: palette.slate[700],
            border: palette.slate[300],
        },
        ghost: {
            default: 'transparent',
            hover: palette.slate[100],
            active: palette.slate[200],
            disabled: 'transparent',
            text: palette.slate[600],
        },
        destructive: {
            default: palette.error[600],
            hover: palette.error[700],
            active: palette.error[800],
            disabled: palette.slate[300],
            text: '#ffffff',
        },
    },

    // Focus ring
    focus: {
        ring: palette.primary[500],
        ringOffset: '#ffffff',
        ringWidth: '2px',
        ringOffsetWidth: '2px',
    },

    // Shadows
    shadow: {
        none: 'none',
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
        // Colored shadows for buttons
        primaryGlow: '0 4px 14px 0 rgba(59, 130, 246, 0.3)',
        accentGlow: '0 4px 14px 0 rgba(139, 92, 246, 0.3)',
    },

    // Spacing scale (4px base)
    spacing: {
        px: '1px',
        0: '0',
        0.5: '0.125rem',  // 2px
        1: '0.25rem',     // 4px
        1.5: '0.375rem',  // 6px
        2: '0.5rem',      // 8px
        2.5: '0.625rem',  // 10px
        3: '0.75rem',     // 12px
        3.5: '0.875rem',  // 14px
        4: '1rem',        // 16px
        5: '1.25rem',     // 20px
        6: '1.5rem',      // 24px
        7: '1.75rem',     // 28px
        8: '2rem',        // 32px
        9: '2.25rem',     // 36px
        10: '2.5rem',     // 40px
        11: '2.75rem',    // 44px
        12: '3rem',       // 48px
        14: '3.5rem',     // 56px
        16: '4rem',       // 64px
        20: '5rem',       // 80px
        24: '6rem',       // 96px
        28: '7rem',       // 112px
        32: '8rem',       // 128px
    },

    // Border radius
    radius: {
        none: '0',
        sm: '0.125rem',   // 2px
        default: '0.25rem', // 4px
        md: '0.375rem',   // 6px
        lg: '0.5rem',     // 8px
        xl: '0.75rem',    // 12px
        '2xl': '1rem',    // 16px
        '3xl': '1.5rem',  // 24px
        full: '9999px',
    },

    // Typography
    typography: {
        fontFamily: {
            sans: "'Inter', system-ui, -apple-system, sans-serif",
            arabic: "'Noto Sans Arabic', 'Inter', sans-serif",
            mono: "'JetBrains Mono', 'Fira Code', monospace",
        },
        fontSize: {
            xs: ['0.75rem', { lineHeight: '1rem' }],       // 12px
            sm: ['0.875rem', { lineHeight: '1.25rem' }],   // 14px
            base: ['1rem', { lineHeight: '1.5rem' }],      // 16px
            lg: ['1.125rem', { lineHeight: '1.75rem' }],   // 18px
            xl: ['1.25rem', { lineHeight: '1.75rem' }],    // 20px
            '2xl': ['1.5rem', { lineHeight: '2rem' }],     // 24px
            '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
            '4xl': ['2.25rem', { lineHeight: '2.5rem' }],  // 36px
            '5xl': ['3rem', { lineHeight: '1' }],          // 48px
        },
        fontWeight: {
            light: '300',
            normal: '400',
            medium: '500',
            semibold: '600',
            bold: '700',
        },
    },

    // Z-index scale
    zIndex: {
        hide: -1,
        auto: 'auto',
        base: 0,
        docked: 10,
        dropdown: 1000,
        sticky: 1100,
        banner: 1200,
        overlay: 1300,
        modal: 1400,
        popover: 1500,
        tooltip: 1600,
        toast: 1700,
        max: 9999,
    },

    // Motion/Animation
    motion: {
        duration: {
            instant: '0ms',
            fast: '100ms',
            normal: '200ms',
            slow: '300ms',
            slower: '500ms',
        },
        easing: {
            default: 'cubic-bezier(0.4, 0, 0.2, 1)',
            linear: 'linear',
            in: 'cubic-bezier(0.4, 0, 1, 1)',
            out: 'cubic-bezier(0, 0, 0.2, 1)',
            inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
            bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        },
    },
} as const;

// ============================================
// Type Exports
// ============================================

export type Tokens = typeof tokens;
export type ColorToken = keyof typeof tokens.bg | keyof typeof tokens.text | keyof typeof tokens.border;
export type SpacingToken = keyof typeof tokens.spacing;
export type RadiusToken = keyof typeof tokens.radius;
export type ShadowToken = keyof typeof tokens.shadow;

// ============================================
// Helper Functions
// ============================================

/**
 * Get a token value by path
 * @example getToken('bg.surface') => '#ffffff'
 */
export function getToken(path: string): string {
    const parts = path.split('.');
    let result: any = tokens;
    for (const part of parts) {
        result = result?.[part];
    }
    return result ?? '';
}

/**
 * Create CSS variable reference
 * @example cssVar('bg-surface') => 'var(--bg-surface)'
 */
export function cssVar(name: string): string {
    return `var(--${name})`;
}

export default tokens;
