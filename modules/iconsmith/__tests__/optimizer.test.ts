/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, it, expect } from 'vitest';
import { optimizeSvg, validateOptimizedSvg } from '../runtime/icon.optimizer';

describe('IconSmith SVG Optimizer', () => {
    describe('optimizeSvg', () => {
        it('removes XML declaration', () => {
            const input = '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            expect(result.svg).not.toContain('<?xml');
            expect(result.optimizations).toContain('Removed XML declaration');
        });

        it('removes comments', () => {
            const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><!-- comment --><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            expect(result.svg).not.toContain('<!-- comment -->');
        });

        it('preserves viewBox attribute', () => {
            const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            expect(result.svg).toContain('viewBox');
        });

        it('preserves xmlns attribute', () => {
            const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            expect(result.svg).toContain('xmlns');
        });

        it('removes empty groups', () => {
            const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g></g><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            expect(result.svg).not.toContain('<g></g>');
        });

        it('collapses whitespace', () => {
            const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">  <path d="M0 0"/>  </svg>';
            const result = optimizeSvg(input);
            expect(result.svg).not.toMatch(/>\s+</);
        });

        it('reports savings', () => {
            const input = '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><!-- remove me --><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            expect(result.savings).toBeGreaterThan(0);
            expect(result.optimizedSize).toBeLessThan(result.originalSize);
        });

        it('handles multiple passes', () => {
            const input = '<?xml version="1.0"?><!-- comment --><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g>  </g><path d="M0 0"/></svg>';
            const result = optimizeSvg(input, 3);
            expect(result.svg).not.toContain('<?xml');
            expect(result.svg).not.toContain('<!--');
            expect(result.svg).not.toContain('<g>');
        });

        it('removes inkscape/sodipodi attributes', () => {
            const input = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://inkscape.org" inkscape:version="1.0" viewBox="0 0 24 24"><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            expect(result.svg).not.toContain('inkscape');
        });

        it('preserves spaces between attributes', () => {
            // Critical test: xmlns and viewBox must have a space between them
            const input = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><path d="M0 0"/></svg>';
            const result = optimizeSvg(input);
            // Must not have xmlns="..."viewBox (no space)
            expect(result.svg).not.toMatch(/xmlns="[^"]*"viewBox/);
            // Must have xmlns="..." viewBox (with space)
            expect(result.svg).toMatch(/xmlns="[^"]*"\s+viewBox/);
            // Ensure the output is still valid
            expect(result.svg).toContain('xmlns=');
            expect(result.svg).toContain('viewBox=');
        });
    });

    describe('validateOptimizedSvg', () => {
        it('passes valid SVG', () => {
            const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0"/></svg>';
            const result = validateOptimizedSvg(svg);
            expect(result.valid).toBe(true);
            expect(result.issues).toHaveLength(0);
        });

        it('fails SVG missing xmlns', () => {
            const svg = '<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>';
            const result = validateOptimizedSvg(svg);
            expect(result.valid).toBe(false);
            expect(result.issues).toContain('Missing xmlns attribute');
        });

        it('fails SVG missing viewBox', () => {
            const svg = '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>';
            const result = validateOptimizedSvg(svg);
            expect(result.valid).toBe(false);
            expect(result.issues).toContain('Missing viewBox attribute');
        });

        it('fails non-SVG content', () => {
            const svg = '<div>Not an SVG</div>';
            const result = validateOptimizedSvg(svg);
            expect(result.valid).toBe(false);
            expect(result.issues).toContain('Missing <svg> element');
        });
    });
});
