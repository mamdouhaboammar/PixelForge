
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 */

export interface ValidationIssue {
    code: 'background_detected' | 'missing_viewbox' | 'raster_image' | 'invalid_svg';
    message: string;
    severity: 'warning' | 'error';
    fixable: boolean;
}

export interface ValidationResult {
    isValid: boolean;
    issues: ValidationIssue[];
}

export class SvgValidator {
    /**
     * Validate SVG code for best practices and requirements
     */
    static validate(svgCode: string): ValidationResult {
        const issues: ValidationIssue[] = [];
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgCode, 'image/svg+xml');

        // Check if parsing failed
        const parserError = doc.querySelector('parsererror');
        if (parserError) {
            return {
                isValid: false,
                issues: [{
                    code: 'invalid_svg',
                    message: 'SVG code is malformed and could not be parsed.',
                    severity: 'error',
                    fixable: false
                }]
            };
        }

        const svgElement = doc.querySelector('svg');
        if (!svgElement) {
            return {
                isValid: false,
                issues: [{
                    code: 'invalid_svg',
                    message: 'No root <svg> element found.',
                    severity: 'error',
                    fixable: false
                }]
            };
        }

        // 1. Check ViewBox
        if (!svgElement.hasAttribute('viewBox')) {
            issues.push({
                code: 'missing_viewbox',
                message: 'SVG is missing viewBox attribute.',
                severity: 'warning',
                fixable: true // We can try to infer it from width/height
            });
        }

        // 2. Check for Raster Images
        const images = doc.querySelectorAll('image');
        if (images.length > 0) {
            issues.push({
                code: 'raster_image',
                message: 'SVG contains raster images (base64 or external). This is not a true vector.',
                severity: 'error',
                fixable: false
            });
        }

        // 3. Check for Background Rect
        // Logic: Look for a rect at 0,0 with width/height matching viewBox or 100%
        const viewBox = svgElement.getAttribute('viewBox')?.split(/[\s,]+/).map(Number);
        const width = viewBox ? viewBox[2] : parseFloat(svgElement.getAttribute('width') || '0');
        const height = viewBox ? viewBox[3] : parseFloat(svgElement.getAttribute('height') || '0');

        const potentialBackgrounds = Array.from(doc.querySelectorAll('rect')).filter(rect => {
            const x = parseFloat(rect.getAttribute('x') || '0');
            const y = parseFloat(rect.getAttribute('y') || '0');
            const w = parseFloat(rect.getAttribute('width') || '0');
            const h = parseFloat(rect.getAttribute('height') || '0');
            const fill = rect.getAttribute('fill');

            // Check if it covers the whole area
            const coversArea = (x === 0 && y === 0 &&
                (w === width || rect.getAttribute('width') === '100%') &&
                (h === height || rect.getAttribute('height') === '100%'));

            // Check if it has a non-transparent fill
            const hasFill = fill && fill !== 'none' && fill !== 'transparent';

            return coversArea && hasFill;
        });

        if (potentialBackgrounds.length > 0) {
            issues.push({
                code: 'background_detected',
                message: 'A background rectangle was detected. Icons should generally have transparent backgrounds.',
                severity: 'warning',
                fixable: true
            });
        }

        return {
            isValid: issues.filter(i => i.severity === 'error').length === 0,
            issues
        };
    }

    /**
     * Attempt to fix common issues
     */
    static fix(svgCode: string, issueCodes: string[]): string {
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgCode, 'image/svg+xml');
        const svgElement = doc.querySelector('svg');
        if (!svgElement) return svgCode;

        // Fix Background
        if (issueCodes.includes('background_detected')) {
            const viewBox = svgElement.getAttribute('viewBox')?.split(/[\s,]+/).map(Number);
            const width = viewBox ? viewBox[2] : parseFloat(svgElement.getAttribute('width') || '0');
            const height = viewBox ? viewBox[3] : parseFloat(svgElement.getAttribute('height') || '0');

            const rects = Array.from(doc.querySelectorAll('rect'));
            rects.forEach(rect => {
                const x = parseFloat(rect.getAttribute('x') || '0');
                const y = parseFloat(rect.getAttribute('y') || '0');
                const w = parseFloat(rect.getAttribute('width') || '0');
                const h = parseFloat(rect.getAttribute('height') || '0');

                if (x === 0 && y === 0 &&
                    (w === width || rect.getAttribute('width') === '100%') &&
                    (h === height || rect.getAttribute('height') === '100%')) {
                    rect.remove();
                }
            });
        }

        // Fix ViewBox (simple inference)
        if (issueCodes.includes('missing_viewbox')) {
            const w = svgElement.getAttribute('width');
            const h = svgElement.getAttribute('height');
            if (w && h) {
                svgElement.setAttribute('viewBox', `0 0 ${parseFloat(w)} ${parseFloat(h)}`);
            }
        }

        return new XMLSerializer().serializeToString(doc);
    }
}
