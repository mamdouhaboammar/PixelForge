/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

/**
 * Browser-friendly SVG optimizer for IconSmith.
 * Applies safe transformations to clean and optimize SVG output.
 * 
 * Note: This is a lightweight alternative to SVGO for browser use.
 * For more aggressive optimization, consider using SVGO in a build step.
 */

export interface OptimizationResult {
    svg: string;
    originalSize: number;
    optimizedSize: number;
    savings: number;
    optimizations: string[];
}

/**
 * Optimize SVG for production use.
 * Applies multiple passes of safe transformations.
 */
export function optimizeSvg(svgCode: string, passes: number = 2): OptimizationResult {
    const originalSize = svgCode.length;
    const optimizations: string[] = [];
    let svg = svgCode;

    for (let pass = 0; pass < passes; pass++) {
        // 1. Remove XML declaration
        if (svg.includes('<?xml')) {
            svg = svg.replace(/<\?xml[^?]*\?>\s*/gi, '');
            if (pass === 0) optimizations.push('Removed XML declaration');
        }

        // 2. Remove DOCTYPE
        if (svg.includes('<!DOCTYPE')) {
            svg = svg.replace(/<!DOCTYPE[^>]*>\s*/gi, '');
            if (pass === 0) optimizations.push('Removed DOCTYPE');
        }

        // 3. Remove comments
        if (svg.includes('<!--')) {
            svg = svg.replace(/<!--[\s\S]*?-->/g, '');
            if (pass === 0) optimizations.push('Removed comments');
        }

        // 4. Remove metadata, title, desc (keep accessibility if needed)
        svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
        svg = svg.replace(/<title[\s\S]*?<\/title>/gi, '');
        svg = svg.replace(/<desc[\s\S]*?<\/desc>/gi, '');

        // 5. Remove empty groups
        svg = svg.replace(/<g>\s*<\/g>/gi, '');
        svg = svg.replace(/<g[^>]*>\s*<\/g>/gi, '');

        // 6. Remove empty defs
        svg = svg.replace(/<defs>\s*<\/defs>/gi, '');
        svg = svg.replace(/<defs[^>]*>\s*<\/defs>/gi, '');

        // 7. Remove sodipodi, inkscape namespaces and attributes
        svg = svg.replace(/\s*xmlns:(sodipodi|inkscape)="[^"]*"/gi, '');
        svg = svg.replace(/\s*(sodipodi|inkscape):[a-z-]+="[^"]*"/gi, '');

        // 8. Remove editor-specific attributes (carefully preserve spacing)
        svg = svg.replace(/\s+data-name="[^"]*"/gi, '');
        svg = svg.replace(/\s+id="[^"]*"/gi, (match) => {
            // Keep IDs that are referenced (url(#id))
            const id = match.match(/id="([^"]*)"/)?.[1];
            if (id && svg.includes(`url(#${id})`)) {
                return match;
            }
            return '';
        });

        // 9. Collapse whitespace BETWEEN tags only (not within tag attributes)
        svg = svg.replace(/>\s+</g, '><');

        // 10. Normalize multiple spaces to single space (but carefully)
        // Only replace multiple consecutive spaces, not single spaces
        svg = svg.replace(/  +/g, ' ');

        // 11. Trim path data whitespace (inside d attribute value only)
        svg = svg.replace(/d="\s+/g, 'd="');
        svg = svg.replace(/\s+"/g, (match, offset) => {
            // Only remove trailing spaces if this is inside a d attribute value
            // Check if we're in a d="..." context by looking back
            const before = svg.substring(Math.max(0, offset - 200), offset);
            if (before.includes('d="') && !before.substring(before.lastIndexOf('d="')).includes('"')) {
                return '"';
            }
            return match; // Preserve the space otherwise
        });

        // 12. Remove leading zeros in numbers
        svg = svg.replace(/(\s|,)0+(\d)/g, '$1$2');

        // 13. Simplify color values
        svg = svg.replace(/#([0-9a-fA-F])\1([0-9a-fA-F])\2([0-9a-fA-F])\3/gi, '#$1$2$3');

        // 14. Remove px units from viewBox, width, height where numeric
        svg = svg.replace(/viewBox="([^"]*?)px/gi, 'viewBox="$1');

        // 15. Normalize quotes (ensure double quotes)
        svg = svg.replace(/='/g, '="');
        svg = svg.replace(/'>/g, '">');
        svg = svg.replace(/'\s/g, '" ');
    }

    // Final cleanup: trim
    svg = svg.trim();

    const optimizedSize = svg.length;
    const savings = originalSize - optimizedSize;

    if (savings > 0 && optimizations.length === 0) {
        optimizations.push('Whitespace and formatting optimized');
    }

    return {
        svg,
        originalSize,
        optimizedSize,
        savings,
        optimizations,
    };
}

/**
 * Quick check if SVG looks valid after optimization
 */
export function validateOptimizedSvg(svg: string): { valid: boolean; issues: string[] } {
    const issues: string[] = [];

    if (!svg.includes('<svg')) {
        issues.push('Missing <svg> element');
    }

    if (!svg.includes('viewBox')) {
        issues.push('Missing viewBox attribute');
    }

    if (!svg.includes('xmlns')) {
        issues.push('Missing xmlns attribute');
    }

    // Basic structure check: SVG should start with <svg and end with </svg>
    if (svg.includes('<svg') && !svg.includes('</svg>')) {
        issues.push('Missing closing </svg> tag');
    }

    return {
        valid: issues.length === 0,
        issues,
    };
}

