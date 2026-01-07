/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import { describe, expect, it } from 'vitest';
import { sanitizeSvg } from '../runtime/icon.sanitizer';

describe('icon.sanitizer', () => {
  it('removes solid background rects and enforces viewBox', () => {
    const raw = `<svg xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#ffffff"/><path d="M0 0h10v10z"/></svg>`;
    const clean = sanitizeSvg(raw, true);
    expect(clean).not.toContain('<rect');
    expect(clean).toContain('viewBox="0 0 24 24"');
    expect(clean).toContain('xmlns="http://www.w3.org/2000/svg"');
  });
});
