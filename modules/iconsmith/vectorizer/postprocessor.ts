/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import type { VectorizationOptions } from './types';

/**
 * Post-process SVG output from tracer
 * Applies: coordinate scaling, viewBox normalization, path simplification, user style options
 */
export function postprocessSvg(
    rawSvg: string,
    options: VectorizationOptions
): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
    const svg = doc.querySelector('svg');

    if (!svg) {
        throw new Error('Invalid SVG: no svg element found');
    }

    const gridSize = options.gridSize;

    // 1. Get original viewBox/dimensions from potrace output
    const originalViewBox = svg.getAttribute('viewBox');
    const originalWidth = parseFloat(svg.getAttribute('width') || '0');
    const originalHeight = parseFloat(svg.getAttribute('height') || '0');

    let sourceWidth = originalWidth;
    let sourceHeight = originalHeight;

    if (originalViewBox) {
        const parts = originalViewBox.split(/[\s,]+/).map(Number);
        if (parts.length >= 4) {
            sourceWidth = parts[2];
            sourceHeight = parts[3];
        }
    }

    // 2. Calculate scale factor to fit target grid
    const scaleX = sourceWidth > 0 ? gridSize / sourceWidth : 1;
    const scaleY = sourceHeight > 0 ? gridSize / sourceHeight : 1;
    const scale = Math.min(scaleX, scaleY); // Use uniform scale

    console.log(`[Postprocessor] Scaling from ${sourceWidth}x${sourceHeight} to ${gridSize}x${gridSize}, scale=${scale.toFixed(4)}`);

    // 3. Apply scale transform to paths if needed
    const paths = svg.querySelectorAll('path');

    if (scale !== 1 && scale > 0 && scale < 1) {
        paths.forEach((path) => {
            const d = path.getAttribute('d');
            if (d) {
                const scaledD = scalePathData(d, scale);
                path.setAttribute('d', scaledD);
            }
        });

        // Also scale any other elements
        const circles = svg.querySelectorAll('circle');
        circles.forEach((circle) => {
            const cx = parseFloat(circle.getAttribute('cx') || '0');
            const cy = parseFloat(circle.getAttribute('cy') || '0');
            const r = parseFloat(circle.getAttribute('r') || '0');
            circle.setAttribute('cx', String(cx * scale));
            circle.setAttribute('cy', String(cy * scale));
            circle.setAttribute('r', String(r * scale));
        });

        const rects = svg.querySelectorAll('rect');
        rects.forEach((rect) => {
            const x = parseFloat(rect.getAttribute('x') || '0');
            const y = parseFloat(rect.getAttribute('y') || '0');
            const w = parseFloat(rect.getAttribute('width') || '0');
            const h = parseFloat(rect.getAttribute('height') || '0');
            rect.setAttribute('x', String(x * scale));
            rect.setAttribute('y', String(y * scale));
            rect.setAttribute('width', String(w * scale));
            rect.setAttribute('height', String(h * scale));
        });
    }

    // 4. Set target viewBox
    svg.setAttribute('viewBox', `0 0 ${gridSize} ${gridSize}`);
    svg.setAttribute('width', String(gridSize));
    svg.setAttribute('height', String(gridSize));
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    // 5. Apply style based on mode
    paths.forEach((path) => {
        if (options.mode === 'outline') {
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', 'currentColor');
            path.setAttribute('stroke-width', String(options.strokeWeight));
            path.setAttribute('stroke-linecap', 'round');
            path.setAttribute('stroke-linejoin', 'round');
        } else {
            path.setAttribute('fill', 'currentColor');
            path.removeAttribute('stroke');
            path.removeAttribute('stroke-width');
        }
        path.removeAttribute('style');
    });

    // 6. Remove any large background rectangles
    const allRects = svg.querySelectorAll('rect');
    allRects.forEach((rect) => {
        const w = parseFloat(rect.getAttribute('width') || '0');
        const h = parseFloat(rect.getAttribute('height') || '0');
        if (w >= gridSize * 0.9 && h >= gridSize * 0.9) {
            rect.remove();
        }
    });

    // 7. Apply path simplification if needed
    if (options.simplifyLevel > 0) {
        paths.forEach((path) => {
            const d = path.getAttribute('d');
            if (d) {
                const simplified = simplifyPath(d, options.simplifyLevel);
                path.setAttribute('d', simplified);
            }
        });
    }

    // 8. Serialize back to string
    const serializer = new XMLSerializer();
    let result = serializer.serializeToString(doc);

    result = result.replace(/<\?xml[^?]*\?>/gi, '');
    result = result.replace(/xmlns:xlink="[^"]*"/gi, '');
    result = result.trim();

    return result;
}

/**
 * Scale all coordinates in path data by a factor
 */
function scalePathData(d: string, scale: number): string {
    // Match numbers (including decimals and negatives)
    return d.replace(/-?[\d.]+/g, (match) => {
        const num = parseFloat(match);
        if (isNaN(num)) return match;
        return (num * scale).toFixed(2);
    });
}

/**
 * Simplify path by reducing point density
 */
function simplifyPath(d: string, level: number): string {
    if (level <= 0) return d;

    const commands = d.match(/[MLHVCSQTAZ][^MLHVCSQTAZ]*/gi);
    if (!commands || commands.length < 3) return d;

    const skipFactor = Math.floor(level / 2) + 1;
    const simplified: string[] = [];
    let skipCount = 0;

    commands.forEach((cmd, i) => {
        const type = cmd[0].toUpperCase();
        if (type === 'M' || type === 'Z' || i === commands.length - 1) {
            simplified.push(cmd);
            skipCount = 0;
        } else if (skipCount >= skipFactor) {
            simplified.push(cmd);
            skipCount = 0;
        } else {
            skipCount++;
        }
    });

    return simplified.join('');
}

/**
 * Convert SVG string to data URL
 */
export function svgToDataUrl(svg: string): string {
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
}

/**
 * Extract path count from SVG
 */
export function getPathCount(svg: string): number {
    const matches = svg.match(/<path/gi);
    return matches ? matches.length : 0;
}

/**
 * Validate SVG structure
 */
export function validateSvgOutput(svg: string): { valid: boolean; issues: string[] } {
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

    const pathCount = getPathCount(svg);
    if (pathCount === 0) {
        issues.push('No path elements found');
    }

    if (pathCount > 100) {
        issues.push(`High path count: ${pathCount}`);
    }

    return {
        valid: issues.filter(i => !i.startsWith('High')).length === 0,
        issues,
    };
}
