/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * PixelForge UI Center - Forbidden Classes
 * 
 * Classes that should NEVER be used directly in components.
 * Use semantic tokens from the UI Center instead.
 * 
 * This file serves as documentation and can be used for:
 * 1. ESLint custom rules
 * 2. CI/CD checks
 * 3. Code review reference
 */

export const forbiddenClasses = {
    // ============================================
    // Raw Color Classes - Use semantic tokens
    // ============================================
    colors: {
        forbidden: [
            // Raw whites and blacks
            'text-white',
            'bg-white',
            'text-black',
            'bg-black',
            'border-white',
            'border-black',

            // Raw color scales (examples - add all variations)
            'text-gray-100', 'text-gray-200', 'text-gray-300', 'text-gray-800', 'text-gray-900',
            'bg-gray-100', 'bg-gray-200', 'bg-gray-300', 'bg-gray-800', 'bg-gray-900',
            'text-slate-100', 'text-slate-200', 'text-slate-300', 'text-slate-800', 'text-slate-900',
            'bg-slate-100', 'bg-slate-200', 'bg-slate-300', 'bg-slate-800', 'bg-slate-900',

            // Raw primary colors
            'text-blue-500', 'text-blue-600', 'text-blue-700',
            'bg-blue-500', 'bg-blue-600', 'bg-blue-700',
            'text-red-500', 'text-red-600', 'text-red-700',
            'bg-red-500', 'bg-red-600', 'bg-red-700',
            'text-green-500', 'text-green-600', 'text-green-700',
            'bg-green-500', 'bg-green-600', 'bg-green-700',
        ],
        replacements: {
            'text-white': 'text-[var(--text-inverse)]',
            'bg-white': 'bg-[var(--bg-surface)]',
            'text-black': 'text-[var(--text-primary)]',
            'bg-black': 'bg-[var(--bg-inverse)]',
            'text-gray-500': 'text-[var(--text-muted)]',
            'text-gray-700': 'text-[var(--text-secondary)]',
            'text-gray-900': 'text-[var(--text-primary)]',
            'bg-gray-100': 'bg-[var(--bg-muted)]',
            'bg-gray-50': 'bg-[var(--bg-subtle)]',
            'border-gray-200': 'border-[var(--border-subtle)]',
            'border-gray-300': 'border-[var(--border-default)]',
            'text-blue-600': 'text-[var(--text-link)]',
            'bg-blue-600': 'bg-[var(--interactive-primary)]',
            'text-red-500': 'text-[var(--text-error)]',
            'bg-red-50': 'bg-[var(--bg-error)]',
            'text-green-600': 'text-[var(--text-success)]',
            'bg-green-50': 'bg-[var(--bg-success)]',
        },
    },

    // ============================================
    // Raw HTML Elements - Use wrapped components
    // ============================================
    elements: {
        forbidden: [
            '<input',     // Use <TextField> or <Textarea>
            '<button',    // Use <Button>
            '<select',    // Use <Select>
            '<textarea',  // Use <Textarea>
        ],
        exceptions: [
            // Files that are allowed to use raw elements
            'ui/components/',  // UI Center implementations
        ],
    },

    // ============================================
    // Inline Styles - Avoid when possible
    // ============================================
    styles: {
        forbidden: [
            'style={{',
            'style: {',
        ],
        exceptions: [
            // Dynamic styles that must be inline
            'width:',
            'height:',
            'transform:',
        ],
    },
};

/**
 * Suggested ESLint rule for forbidden classes
 * 
 * Add to .eslintrc.js:
 * ```js
 * module.exports = {
 *   rules: {
 *     'pixelforge/no-forbidden-classes': ['error', {
 *       forbiddenPatterns: [
 *         'text-white', 'bg-white', 'text-black', 'bg-black',
 *         // ... other patterns
 *       ]
 *     }]
 *   }
 * }
 * ```
 */
export const eslintRuleConfig = {
    'pixelforge/no-raw-colors': {
        pattern: /(text|bg|border)-(white|black|gray-\d+|slate-\d+|blue-\d+|red-\d+|green-\d+)/g,
        message: 'Use semantic color tokens from UI Center instead of raw colors',
    },
    'pixelforge/use-ui-components': {
        pattern: /<(input|button|select|textarea)\s/g,
        message: 'Use wrapped components from UI Center: TextField, Button, Select, Textarea',
        ignoreFiles: ['ui/components/**'],
    },
};

/**
 * Helper to check if a className contains forbidden classes
 */
export function hasForbiddenClasses(className: string): {
    hasForbidden: boolean;
    found: string[];
    suggestions: Record<string, string>;
} {
    const classList = className.split(/\s+/);
    const found: string[] = [];
    const suggestions: Record<string, string> = {};

    for (const cls of classList) {
        if (forbiddenClasses.colors.forbidden.includes(cls)) {
            found.push(cls);
            const replacement = forbiddenClasses.colors.replacements[cls as keyof typeof forbiddenClasses.colors.replacements];
            if (replacement) {
                suggestions[cls] = replacement;
            }
        }
    }

    return {
        hasForbidden: found.length > 0,
        found,
        suggestions,
    };
}

export default forbiddenClasses;
