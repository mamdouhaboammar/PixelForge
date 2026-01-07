/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

// Common background colors to remove
const BACKGROUND_COLORS = [
    'white', '#fff', '#ffffff', '#FFF', '#FFFFFF',
    'rgb(255,255,255)', 'rgb(255, 255, 255)',
    '#fafafa', '#f5f5f5', '#f0f0f0', '#eeeeee', '#eee',
    '#e0e0e0', '#d0d0d0', '#c0c0c0',
];

function isBackgroundColor(color: string | null): boolean {
    if (!color) return false;
    const normalized = color.toLowerCase().replace(/\s/g, '');
    return BACKGROUND_COLORS.some(bg => normalized === bg.toLowerCase().replace(/\s/g, ''));
}

/**
 * Sanitize SVG to remove unsafe/raster elements and enforce icon constraints.
 * This is intentionally strict to keep output production-ready.
 */
export function sanitizeSvg(svgCode: string, enforceTransparent: boolean = true): string {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode.trim(), 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return svgCode;

    // Ensure xmlns and viewBox (default to 24 grid)
    if (!svgEl.getAttribute('xmlns')) {
        svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }
    if (!svgEl.getAttribute('viewBox')) {
        svgEl.setAttribute('viewBox', '0 0 24 24');
    }

    // Remove disallowed elements
    doc.querySelectorAll('script, style, foreignObject, iframe').forEach((node) => node.remove());
    doc.querySelectorAll('image').forEach((node) => node.remove());
    doc.querySelectorAll('filter, feGaussianBlur, feDropShadow').forEach((node) => node.remove());
    doc.querySelectorAll('metadata, title, desc').forEach((node) => node.remove());

    // Remove empty defs (keep non-empty for gradients/masks if needed)
    doc.querySelectorAll('defs').forEach((defs) => {
        if (!defs.children.length) defs.remove();
    });

    // Remove backgrounds covering canvas
    if (enforceTransparent) {
        const viewBox = svgEl.getAttribute('viewBox')?.split(/[\s,]+/).map(Number);
        const viewW = viewBox ? viewBox[2] : 24;
        const viewH = viewBox ? viewBox[3] : 24;

        doc.querySelectorAll('rect').forEach((rect) => {
            const x = parseFloat(rect.getAttribute('x') || '0');
            const y = parseFloat(rect.getAttribute('y') || '0');
            const widthAttr = rect.getAttribute('width') || '';
            const heightAttr = rect.getAttribute('height') || '';
            const w = parseFloat(widthAttr || '0');
            const h = parseFloat(heightAttr || '0');
            const fill = rect.getAttribute('fill');
            const style = rect.getAttribute('style') || '';

            // Check if it covers the full canvas
            const coversAll =
                x === 0 &&
                y === 0 &&
                ((widthAttr === '100%' || w >= viewW) && (heightAttr === '100%' || h >= viewH));

            // Check if it has a background-like fill
            const hasBgFill = fill && fill !== 'none' && fill !== 'transparent';
            const hasStyleBg = style.includes('fill') && !style.includes('fill:none');

            // Remove if covers all and has fill, OR if it's a known background color rect
            if ((coversAll && (hasBgFill || hasStyleBg)) || isBackgroundColor(fill)) {
                // Double check: if this is the only visual element, don't remove it
                const siblings = rect.parentElement?.querySelectorAll('path, circle, ellipse, line, polyline, polygon') || [];
                if (siblings.length > 0) {
                    rect.remove();
                }
            }
        });

        // Also remove circle/ellipse backgrounds that cover the canvas
        doc.querySelectorAll('circle, ellipse').forEach((shape) => {
            const fill = shape.getAttribute('fill');
            if (isBackgroundColor(fill)) {
                const siblings = shape.parentElement?.querySelectorAll('path, rect, line, polyline, polygon') || [];
                if (siblings.length > 0) {
                    shape.remove();
                }
            }
        });
    }

    // Enforce outline defaults if not provided
    if (!svgEl.getAttribute('fill')) {
        svgEl.setAttribute('fill', 'none');
    }
    if (!svgEl.getAttribute('stroke')) {
        svgEl.setAttribute('stroke', 'currentColor');
        svgEl.setAttribute('stroke-linecap', 'round');
        svgEl.setAttribute('stroke-linejoin', 'round');
    }

    // Clean up result
    let result = new XMLSerializer().serializeToString(doc);

    // Remove XML declaration if serializer added it
    result = result.replace(/<\?xml[^?]*\?>\s*/gi, '');

    return result;
}

