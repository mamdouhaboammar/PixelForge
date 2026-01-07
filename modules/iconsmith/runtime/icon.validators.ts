/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

export interface IconValidationResult {
    valid: boolean;
    issues: string[];
    quality: 'good' | 'acceptable' | 'poor';
    metrics: {
        pathCount: number;
        commandCount: number;
        hasViewBox: boolean;
        hasBackground: boolean;
    };
}

export function validateSvg(svgCode: string): { valid: boolean; issues: string[] } {
    const issues: string[] = [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');

    if (!svgCode || !svgCode.includes('<svg')) {
        issues.push('Missing <svg> tag');
    }
    if (!svgCode.includes('viewBox')) {
        issues.push('Missing viewBox attribute');
    }
    if (/viewBox="0 0 0 0"/i.test(svgCode)) {
        issues.push('Invalid viewBox values');
    }
    if (/<image[\s\S]*?(href|xlink:href)=/i.test(svgCode)) {
        issues.push('Raster images not allowed in SVG');
    }
    if (/<foreignObject/i.test(svgCode)) {
        issues.push('foreignObject not allowed');
    }
    if (/<filter|<feGaussianBlur|<feDropShadow/i.test(svgCode)) {
        issues.push('Filters/shadows detected');
    }

    // Complexity check
    if (svgEl) {
        const shapeCount = doc.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon').length;
        const complexityThreshold = 120;
        if (shapeCount > complexityThreshold) {
            issues.push(`Complexity high: ${shapeCount} nodes`);
        }
    }

    // Background detection for full-canvas rects with fill
    const viewBoxMatch = svgCode.match(/viewBox="([\d.\s-]+)"/i);
    if (viewBoxMatch?.[1]) {
        const parts = viewBoxMatch[1].split(/[\s,]+/).map(Number);
        const w = parts[2];
        const h = parts[3];
        const backgroundRect = new RegExp(`<rect[^>]*?(width="100%"|width="${w}")([^>]*?)(height="100%"|height="${h}")([^>]*?)fill="(?!none|transparent)[^"]+"[^>]*?>`, 'i');
        if (backgroundRect.test(svgCode)) {
            issues.push('Background fill detected');
        }
    }

    const blocking = issues.filter((i) => !i.toLowerCase().includes('complexity'));

    return {
        valid: blocking.length === 0,
        issues,
    };
}

/**
 * Validate icon response quality before showing to user
 * This is a verification gate to catch random/broken outputs
 */
export function validateIconResponse(svgCode: string): IconValidationResult {
    const issues: string[] = [];
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');

    // Check for parse errors
    const parseError = doc.querySelector('parsererror');
    if (parseError) {
        return {
            valid: false,
            issues: ['SVG parsing failed - malformed XML'],
            quality: 'poor',
            metrics: { pathCount: 0, commandCount: 0, hasViewBox: false, hasBackground: false },
        };
    }

    // Metrics collection
    const hasViewBox = svgCode.includes('viewBox');
    let pathCount = 0;
    let commandCount = 0;
    let hasBackground = false;

    if (svgEl) {
        // Count paths and shapes
        const shapes = doc.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon');
        pathCount = shapes.length;

        // Count path commands (M, L, C, Q, A, etc.)
        const pathCommands = svgCode.match(/[MLHVCSQTAZ]/gi);
        commandCount = pathCommands?.length || 0;

        // Check for background rect
        const viewBoxMatch = svgCode.match(/viewBox="([\d.\s-]+)"/i);
        if (viewBoxMatch?.[1]) {
            const parts = viewBoxMatch[1].split(/[\s,]+/).map(Number);
            const w = parts[2];
            const h = parts[3];
            const rects = doc.querySelectorAll('rect');
            rects.forEach((rect) => {
                const rw = parseFloat(rect.getAttribute('width') || '0');
                const rh = parseFloat(rect.getAttribute('height') || '0');
                const fill = rect.getAttribute('fill');
                if ((rw >= w || rect.getAttribute('width') === '100%') &&
                    (rh >= h || rect.getAttribute('height') === '100%') &&
                    fill && fill !== 'none' && fill !== 'transparent') {
                    hasBackground = true;
                }
            });
        }
    }

    const metrics = { pathCount, commandCount, hasViewBox, hasBackground };

    // Quality checks
    if (!hasViewBox) {
        issues.push('Missing viewBox - icon may not scale correctly');
    }

    if (pathCount === 0) {
        issues.push('No shape elements found - empty icon');
    }

    // Minimum complexity check (avoid too-simple outputs)
    const MIN_COMMANDS = 4;
    if (commandCount < MIN_COMMANDS && pathCount > 0) {
        issues.push(`Low path complexity (${commandCount} commands) - icon may be too simple`);
    }

    // Too many random shapes (heuristic for garbage output)
    const MAX_PATHS_WITHOUT_MEANING = 50;
    if (pathCount > MAX_PATHS_WITHOUT_MEANING && commandCount < pathCount * 2) {
        issues.push(`Suspicious output: ${pathCount} shapes with low command density`);
    }

    if (hasBackground) {
        issues.push('Background detected - should be transparent');
    }

    // Determine quality
    let quality: 'good' | 'acceptable' | 'poor' = 'good';
    if (issues.length > 0) {
        quality = issues.some(i =>
            i.includes('empty') ||
            i.includes('parsing failed') ||
            i.includes('Suspicious')
        ) ? 'poor' : 'acceptable';
    }

    return {
        valid: !issues.some(i => i.includes('empty') || i.includes('parsing failed')),
        issues,
        quality,
        metrics,
    };
}

/**
 * Check if SVG represents a recognizable icon shape
 * Returns suggestions if shape seems random
 */
export function checkShapeCoherence(svgCode: string): { coherent: boolean; suggestion?: string } {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode, 'image/svg+xml');
    const paths = doc.querySelectorAll('path');

    if (paths.length === 0) {
        return { coherent: true }; // No paths to check
    }

    // Check for reasonable path structure
    let hasClosedPath = false;
    let hasReasonableSize = false;

    paths.forEach((path) => {
        const d = path.getAttribute('d') || '';
        if (d.includes('Z') || d.includes('z')) {
            hasClosedPath = true;
        }
        // Check if path has reasonable command count
        const commands = d.match(/[MLHVCSQTAZ]/gi);
        if (commands && commands.length >= 3 && commands.length <= 100) {
            hasReasonableSize = true;
        }
    });

    if (!hasReasonableSize && paths.length > 3) {
        return {
            coherent: false,
            suggestion: 'Icon appears to have random/scattered shapes. Try a simpler prompt.',
        };
    }

    return { coherent: true };
}

