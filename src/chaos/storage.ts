/**
 * Chaos-layer storage: uses localStorage only when app persistence is enabled
 * (key 'faktorisieren.v3' exists), otherwise memory only (sandbox-safe).
 * Memory survives off/on within the same page.
 */
const LS2: Storage | null = (() => {
  try {
    const s = window.localStorage,
      k = '__c_t';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch {
    return null;
  }
})();
const MEM: Record<string, string> = {};

export const pget = (k: string): string | null => {
  try {
    if (LS2 && LS2.getItem('faktorisieren.v3')) return LS2.getItem(k);
  } catch {}
  return MEM[k] ?? null;
};
export const pset = (k: string, v: string | number): void => {
  MEM[k] = String(v);
  try {
    if (LS2 && LS2.getItem('faktorisieren.v3')) LS2.setItem(k, String(v));
  } catch {}
};

/** Volatile flags (memory only), e.g. whether the cookie banner was dismissed. */
export const MEMO = { cookie: false };
