/**
 * Speicher der Chaos-Ebene: in localStorage nur, wenn die App-Speicherung eingeschaltet ist
 * (Schlüssel 'faktorisieren.v3' existiert), sonst nur im Arbeitsspeicher (Sandbox-sicher).
 * Der Arbeitsspeicher überlebt Aus/Ein innerhalb derselben Seite.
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

/** Flüchtige Merker (nur Arbeitsspeicher), z. B. ob das Keks-Banner schon erledigt ist. */
export const MEMO = { cookie: false };
