/** Term notation. Minus is a real minus sign (U+2212). */
export const MI = '−';

/** Non-negative integer from an input, otherwise null. */
export function num(s: string): number | null {
  const t = String(s).trim();
  return /^\d+$/.test(t) ? +t : null;
}
/** Integer with sign (also − and –), otherwise null. */
export function snum(s: string): number | null {
  const t = String(s).replace(/\s+/g, '').replace(/[−–—]/g, '-');
  return /^[+-]?\d+$/.test(t) ? +t : null;
}
/** Number, negatives in parentheses: −3 → (−3) */
export const Nn = (n: number): string => (n < 0 ? `(${MI}${-n})` : String(n));
/** Sign with spacing: 3 → " + 3", −3 → " − 3" */
export const sg = (n: number): string => (n < 0 ? ` ${MI} ${-n}` : ` + ${n}`);
/** Linear part: (x, 7) → " + 7x", (x, −1) → " − x", (x, 0) → "" */
export const lin = (v: string, b: number): string =>
  b === 0 ? '' : (b < 0 ? ` ${MI} ` : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + v;
/** Trinomial x² + bx + c */
export const tri = (v: string, b: number, c: number): string => `${v}²${lin(v, b)}${c === 0 ? '' : sg(c)}`;
/** Binomial (x + p) */
export const bin = (v: string, p: number): string => `(${v}${sg(p)})`;
/** Product (x + p)(x + q), written as a square when p = q */
export const prod = (v: string, p: number, q: number): string =>
  p === q ? `${bin(v, p)}²` : `${bin(v, p)}${bin(v, q)}`;
/** Alle Zerlegungen von c in zwei Faktoren a ≤ b. */
export function pairsOf(c: number): [number, number][] {
  const o: [number, number][] = [];
  for (let a = 1; a * a <= c; a++) if (c % a === 0) o.push([a, c / a]);
  return o;
}
