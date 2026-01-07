/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, expect, it } from 'vitest';
import { validateSvg, validateIconResponse, checkShapeCoherence } from '../runtime/icon.validators';

describe('icon.validators', () => {
  describe('validateSvg', () => {
    it('flags missing viewBox', () => {
      const result = validateSvg('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h10v10z"/></svg>');
      expect(result.valid).toBe(false);
      expect(result.issues).toContain('Missing viewBox attribute');
    });

    it('flags raster images', () => {
      const result = validateSvg('<svg viewBox="0 0 24 24"><image href="foo.png" /></svg>');
      expect(result.valid).toBe(false);
      expect(result.issues.some((i) => i.includes('Raster'))).toBe(true);
    });

    it('passes valid SVG', () => {
      const validSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2L2 22h20z"/></svg>';
      const result = validateSvg(validSvg);
      expect(result.valid).toBe(true);
    });

    it('flags invalid viewBox values', () => {
      const result = validateSvg('<svg viewBox="0 0 0 0"><path d="M0 0h10v10z"/></svg>');
      expect(result.valid).toBe(false);
      expect(result.issues).toContain('Invalid viewBox values');
    });

    it('flags foreignObject elements', () => {
      const result = validateSvg('<svg viewBox="0 0 24 24"><foreignObject><div>text</div></foreignObject></svg>');
      expect(result.valid).toBe(false);
      expect(result.issues).toContain('foreignObject not allowed');
    });
  });

  describe('validateIconResponse', () => {
    it('detects empty icons', () => {
      const emptySvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"></svg>';
      const result = validateIconResponse(emptySvg);
      expect(result.valid).toBe(false);
      expect(result.quality).toBe('poor');
      expect(result.issues.some(i => i.includes('empty'))).toBe(true);
    });

    it('detects low path complexity', () => {
      // SVG with just a simple rect - rect counts as a shape element
      const simpleSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14"/></svg>';
      const result = validateIconResponse(simpleSvg);
      // Rect is counted as a shape, but has no explicit path 'd' attribute
      expect(result.metrics.pathCount).toBe(1);
      expect(result.valid).toBe(true); // Simple but valid
    });

    it('passes well-formed icons', () => {
      const goodSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>';
      const result = validateIconResponse(goodSvg);
      expect(result.valid).toBe(true);
      expect(result.quality).not.toBe('poor');
      expect(result.metrics.pathCount).toBeGreaterThan(0);
      expect(result.metrics.commandCount).toBeGreaterThan(0);
    });

    it('detects malformed SVG', () => {
      const badSvg = '<svg><this is not valid xml';
      const result = validateIconResponse(badSvg);
      expect(result.valid).toBe(false);
      expect(result.quality).toBe('poor');
    });

    it('detects background rectangles', () => {
      const bgSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="0" y="0" width="24" height="24" fill="white"/><path d="M12 2L2 22h20z"/></svg>';
      const result = validateIconResponse(bgSvg);
      expect(result.issues.some(i => i.includes('Background'))).toBe(true);
    });
  });

  describe('checkShapeCoherence', () => {
    it('accepts coherent shapes', () => {
      const coherentSvg = '<svg viewBox="0 0 24 24"><path d="M12 2L2 22h20Z"/></svg>';
      const result = checkShapeCoherence(coherentSvg);
      expect(result.coherent).toBe(true);
    });

    it('detects scattered random shapes', () => {
      // Many paths with minimal commands each
      const randomSvg = `<svg viewBox="0 0 24 24">
        <path d="M1 1"/>
        <path d="M2 2"/>
        <path d="M3 3"/>
        <path d="M4 4"/>
        <path d="M5 5"/>
      </svg>`;
      const result = checkShapeCoherence(randomSvg);
      expect(result.coherent).toBe(false);
      expect(result.suggestion).toBeDefined();
    });

    it('handles SVG without paths', () => {
      const noPathSvg = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>';
      const result = checkShapeCoherence(noPathSvg);
      expect(result.coherent).toBe(true);
    });
  });
});
