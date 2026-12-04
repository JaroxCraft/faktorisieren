import type { WorksheetItem, WorksheetKind, WorksheetOptions, WorksheetType } from '../types';
import { pairsOf, prod, tri } from './algebra';
import { pick, pr, rand, rnd, withSeed } from './rng';

export const GT: Record<WorksheetType, string> = {
  mix: 'Gemischt',
  fakt: 'Faktorisieren',
  ausm: 'Ausmultiplizieren',
  quad: 'Quadrate',
  luecke: 'Lückenterme',
  zerl: 'Zerlegen',
  det: 'Fehlerdetektiv',
};
/** Arbeitsanweisung über dem Blatt (nur bei einem einzigen Typ) */
export const GINS: Record<WorksheetKind, string> = {
  fakt: 'Faktorisiere.',
  ausm: 'Multipliziere aus.',
  quad: 'Faktorisiere. Achtung: Quadrate!',
  luecke: 'Ergänze die Lücken.',
  zerl: 'Finde alle Zerlegungen in zwei Faktoren.',
  det: 'Stimmt die Faktorisierung? Wenn nicht: korrigiere.',
};
/** Kurzanweisung pro Aufgabe auf gemischten Blättern */
export const GK: Record<WorksheetKind, string> = {
  fakt: 'Faktorisiere',
  ausm: 'Multipliziere aus',
  quad: 'Faktorisiere',
  luecke: 'Ergänze',
  zerl: 'Zerlege',
  det: 'Stimmt das?',
};
export const GDEF: WorksheetOptions = {
  typ: 'mix',
  n: 12,
  max: 9,
  neg: 0,
  vars: 0,
  sq: 1,
  cols: 2,
  sol: 'anhang',
  title: 'Faktorisieren üben',
  seed: 0,
};

const isType = (s: string | null): s is WorksheetType => !!s && s in GT;
const isSol = (s: string | null): s is WorksheetOptions['sol'] => s === 'anhang' || s === 'direkt' || s === 'keine';

/** Optionen aus URL-Parametern lesen; Ungültiges fällt auf die Standardwerte zurück. */
export function readG(q: URLSearchParams): WorksheetOptions {
  const o: WorksheetOptions = { ...GDEF };
  const typ = q.get('typ');
  if (isType(typ)) o.typ = typ;
  const n = parseInt(q.get('n') ?? '');
  if (n >= 4 && n <= 40) o.n = n;
  const mx = parseInt(q.get('max') ?? '');
  if ([5, 9, 12, 20].includes(mx)) o.max = mx;
  for (const k of ['neg', 'vars', 'sq'] as const) if (q.has(k)) o[k] = q.get(k) === '1' ? 1 : 0;
  const c = parseInt(q.get('cols') ?? '');
  if ([1, 2, 3].includes(c)) o.cols = c;
  const sol = q.get('sol');
  if (isSol(sol)) o.sol = sol;
  const title = q.get('title');
  if (title) o.title = title.slice(0, 80);
  const sd = parseInt(q.get('seed') ?? '');
  o.seed = sd > 0 ? sd : 1000 + Math.floor(Math.random() * 9000);
  return o;
}

export const gq = (o: WorksheetOptions): string =>
  new URLSearchParams(Object.entries(o).map(([k, v]) => [k, String(v)])).toString();

type Draft = Omit<WorksheetItem, 'n'>;

/** Erzeugt die Aufgaben eines Blatts. Gleiche Optionen ergeben immer dieselben Aufgaben. */
export function gItems(o: WorksheetOptions): WorksheetItem[] {
  return withSeed(o.seed * 7919 + o.n * 31 + o.max, () => {
    const kinds: WorksheetKind[] =
      o.typ === 'mix' ? ['fakt', 'ausm', 'luecke', 'quad', 'fakt', 'det', 'zerl'] : [o.typ];
    const out: WorksheetItem[] = [],
      seen = new Set<string>();
    const gv = () => (o.vars ? pick(['x', 'a', 'b', 'y', 'm', 'n', 't', 'z']) : 'x');
    const gp = (allowSq: boolean): [number, number] => {
      let p: number,
        q: number,
        k = 0;
      do {
        p = rnd(1, o.max);
        q = rnd(1, o.max);
        if (o.neg) {
          if (rand() < 0.45) p = -p;
          if (rand() < 0.45) q = -q;
        }
        k++;
      } while (k < 40 && !allowSq && p === q);
      return [p, q];
    };
    const make: Record<WorksheetKind, () => Draft> = {
      fakt() {
        const v = gv();
        const [p, q0] = gp(false);
        const q = o.sq && rand() < 0.15 ? p : q0;
        const b = p + q,
          c = p * q;
        return { k: 'fakt', key: `f${b},${c}`, v, p, q, b, c, QT: `${tri(v, b, c)} =`, AT: prod(v, p, q) };
      },
      ausm() {
        const v = gv();
        const [p, q] = gp(true);
        const b = p + q,
          c = p * q;
        return { k: 'ausm', key: `a${p},${q}`, v, p, q, b, c, QT: `${prod(v, p, q)} =`, AT: tri(v, b, c) };
      },
      quad() {
        const v = gv();
        const a = rnd(2, Math.max(3, o.max));
        const sgn = o.neg && rand() < 0.4 ? -1 : 1;
        const r = rand();
        if (r < 0.55) {
          const p = sgn * a;
          return {
            k: 'quad',
            key: `q${p}`,
            v,
            p,
            q: p,
            b: 2 * p,
            c: p * p,
            QT: `${tri(v, 2 * p, p * p)} =`,
            AT: prod(v, p, p),
          };
        }
        const p = sgn * (a - 1),
          q = sgn * (a + 1);
        return {
          k: 'quad',
          key: `q${p},${q}`,
          v,
          p,
          q,
          b: p + q,
          c: p * q,
          QT: `${tri(v, p + q, p * q)} =`,
          AT: prod(v, p, q),
        };
      },
      luecke() {
        const v = gv();
        const [p, q] = pr(2, Math.max(4, o.max));
        const b = p + q,
          c = p * q;
        const t = rand() < 0.5 ? 1 : 2;
        return t === 1
          ? {
              k: 'luecke',
              lt: 1,
              key: `l1${p},${q}`,
              v,
              p,
              q,
              b,
              c,
              QT: `(${v} + ${p})(${v} + ☐) = ${v}² + ${b}${v} + ☐`,
              AT: `☐ = ${q}, ☐ = ${c}`,
            }
          : {
              k: 'luecke',
              lt: 2,
              key: `l2${p},${q}`,
              v,
              p,
              q,
              b,
              c,
              QT: `${v}² + ☐${v} + ${c} = (${v} + ${p})(${v} + ☐)`,
              AT: `☐ = ${b}, ☐ = ${q}`,
            };
      },
      zerl() {
        const pool = [
          12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 64, 72, 80, 84, 90, 96, 100,
        ].filter((c) => c <= Math.max(30, o.max * o.max));
        const c = pick(pool);
        const all = pairsOf(c);
        return {
          k: 'zerl',
          key: `z${c}`,
          v: 'x',
          p: 0,
          q: 0,
          b: 0,
          c,
          all,
          QT: `Alle Zerlegungen von ${c}`,
          AT: all.map((p) => `${p[0]} · ${p[1]}`).join(', '),
        };
      },
      det() {
        const v = gv();
        let p: number,
          q: number,
          k = 0;
        do {
          [p, q] = pr(2, Math.max(5, o.max));
          k++;
        } while (pairsOf(p * q).length < 2 && k < 30);
        const b = p + q,
          c = p * q;
        const ty = pick(['ok', 'ok', 'summe', 'direkt', 'plus']);
        const ok = ty === 'ok';
        let cl: string;
        if (ty === 'ok') cl = prod(v, p, q);
        else if (ty === 'direkt') cl = prod(v, b, c);
        else if (ty === 'plus') cl = `(${v} + ${p}) + (${v} + ${q})`;
        else {
          const z = pick(pairsOf(c).filter((x) => x[0] + x[1] !== b));
          cl = prod(v, z[0], z[1]);
        }
        return {
          k: 'det',
          key: `d${b},${c},${ty}`,
          v,
          p,
          q,
          b,
          c,
          ok,
          QT: `${tri(v, b, c)} = ${cl}`,
          AT: ok ? 'Stimmt.' : `Stimmt nicht: ${prod(v, p, q)}`,
        };
      },
    };
    for (let n = 0; n < o.n; n++) {
      let it: Draft,
        k = 0;
      do {
        it = make[o.typ === 'mix' ? kinds[(n + Math.floor(rand() * 2)) % kinds.length] : kinds[0]]();
        k++;
      } while (seen.has(it.key) && k < 25);
      seen.add(it.key);
      out.push({ ...it, n });
    }
    return out;
  });
}
