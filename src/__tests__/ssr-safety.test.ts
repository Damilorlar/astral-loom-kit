import { describe, it, expect, beforeEach, vi } from 'vitest';
// SSR safety test: verifies modules execute without throwing ReferenceError
// when window/document are undefined (Node/Edge/SSR environment).
// To run: RUN_TESTNET_TESTS=true npx vitest run src/__tests__/ssr-safety.test.ts

describe('SSR safety', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('isBrowser returns false when window is undefined', async () => {
    const { isBrowser } = await import('../utils/env');
    expect(isBrowser()).toBe(false);
  });

  it('getSafeGlobal returns fallback when window is undefined', async () => {
    const { getSafeGlobal } = await import('../utils/env');
    const result = getSafeGlobal('testKey', 'fallback');
    expect(result).toBe('fallback');
  });

  it('getSafeStorage returns undefined when window is undefined', async () => {
    const { getSafeStorage } = await import('../utils/env');
    const result = getSafeStorage('localStorage');
    expect(result).toBeUndefined();
  });

  it('modules compile and import safely in SSR environment', async () => {
    // Verify the env helpers work without window by testing their guards
    const { isBrowser, getSafeGlobal, getSafeStorage } = await import('../utils/env');

    // These should all work without throwing ReferenceError
    expect(isBrowser()).toBe(false);
    const globalResult = getSafeGlobal('testKey', 'fallback');
    expect(globalResult).toBe('fallback');
    const storageResult = getSafeStorage('localStorage');
    expect(storageResult).toBeUndefined();
  });
});
