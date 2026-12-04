/**
 * Zufall. Normalerweise Math.random; für Arbeitsblätter und Beispieldaten deterministisch,
 * damit «Blatt-Nummer + Einstellungen» immer dasselbe Blatt ergeben.
 */
let source: () => number = Math.random;

/** Mulberry32: kleiner, schneller Pseudo-Zufallsgenerator mit Startwert. */
export function mulberry(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Führt fn mit festem Startwert aus und stellt danach Math.random wieder her. */
export function withSeed<T>(seed: number, fn: () => T): T {
  const prev = source;
  source = mulberry(seed);
  try {
    return fn();
  } finally {
    source = prev;
  }
}

export const rand = (): number => source();
/** Ganze Zahl von a bis b (inklusive). */
export const rnd = (a: number, b: number): number => a + Math.floor(source() * (b - a + 1));
export const pick = <T>(a: readonly T[]): T => a[Math.floor(source() * a.length)];
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(source() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** Zwei verschiedene Zahlen aus [lo, hi], aufsteigend. */
export function pr(lo: number, hi: number): [number, number] {
  const a = rnd(lo, hi);
  let b = rnd(lo, hi);
  while (b === a) b = rnd(lo, hi);
  return a < b ? [a, b] : [b, a];
}
