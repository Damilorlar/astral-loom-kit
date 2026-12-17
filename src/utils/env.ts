/**
 * SSR safety helpers for astral-loom-kit.
 * Guards against accessing browser globals (`window`, `localStorage`, `navigator`)
 * in Node / server-side rendering environments where these are `undefined`.
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined' && window !== null;
}

export function getSafeGlobal<T>(key: string, defaultValue?: T): T | undefined {
  if (!isBrowser()) {
    return defaultValue;
  }
  const globalValue = (globalThis as unknown as { [k: string]: unknown })[key];
  if (globalValue === undefined) {
    return defaultValue;
  }
  return globalValue as T;
}

export function getSafeStorage(
  storageName: 'localStorage' | 'sessionStorage',
): Storage | undefined {
  if (!isBrowser()) {
    return undefined;
  }
  const storage = (window as unknown as { [k: string]: unknown })[storageName];
  if (!(storage instanceof Storage)) {
    return undefined;
  }
  return storage;
}
