
/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock crypto.randomUUID for tests
if (typeof crypto === 'undefined') {
    (globalThis as any).crypto = {
        randomUUID: () => `test-uuid-${Math.random().toString(36).slice(2)}`,
    } as any;
}

// Mock URL.createObjectURL and revokeObjectURL
(globalThis as any).URL.createObjectURL = vi.fn(() => 'blob:test-url');
(globalThis as any).URL.revokeObjectURL = vi.fn();

// Mock fetch for tests
(globalThis as any).fetch = vi.fn(() =>
    Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
    })
) as any;
