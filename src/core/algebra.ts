/** Schreibweise von Termen. Minus als echtes Minuszeichen (U+2212). */
export const MI = '−';

/** Nicht-negative ganze Zahl aus einer Eingabe, sonst null. */
export function num(s: string): number | null {
  const t = String(s).trim();
  return /^\d+$/.test(t) ? +t : null;
}
/** Ganze Zahl mit Vorzeichen (auch − und –), sonst null. */
export function snum(s: string): number | null {
  const t = String(s).replace(/\s+/g, '').replace(/[−–—]/g, '-');
  return /^[+-]?\d+$/.test(t) ? +t : null;
}
/** Zahl, negative in Klammern: −3 → (−3) */
export const Nn = (n: number): string => (n < 0 ? `(${MI}${-n})` : String(n));
/** Vorzeichen mit Abstand: 3 → « + 3», −3 → « − 3» */
export const sg = (n: number): string => (n < 0 ? ` ${MI} ${-n}` : ` + ${n}`);
/** Linearer Teil: (x, 7) → « + 7x», (x, −1) → « − x», (x, 0) → «» */
export const lin = (v: string, b: number): string =>
  b === 0 ? '' : (b < 0 ? ` ${MI} ` : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + v;
/** Trinom x² + bx + c */
export const tri = (v: string, b: number, c: number): string => `${v}²${lin(v, b)}${c === 0 ? '' : sg(c)}`;
/** Binom (x + p) */
export const bin = (v: string, p: number): string => `(${v}${sg(p)})`;
/** Produkt (x + p)(x + q), bei p = q als Quadrat */
export const prod = (v: string, p: number, q: number): string =>
  p === q ? `${bin(v, p)}²` : `${bin(v, p)}${bin(v, q)}`;
/** Alle Zerlegungen von c in zwei Faktoren a ≤ b. */
export function pairsOf(c: number): [number, number][] {
  const o: [number, number][] = [];
  for (let a = 1; a * a <= c; a++) if (c % a === 0) o.push([a, c / a]);
  return o;
}
