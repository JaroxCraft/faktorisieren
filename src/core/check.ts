import { E } from '../training/errors';
import { CK } from '../ui/icons';
import { Nn, lin, prod, sg, tri } from './algebra';
import { M, T } from './format';

export interface Verdict {
  ok?: boolean;
  /** weicher Hinweis (zählt nicht als Fehlversuch) */
  soft?: boolean;
  msg: string;
}

/** Prüft zwei Zahlen p, q gegen x² + bx + c und erklärt den Fehler. */
export function judge(p: number, q: number, b: number, c: number): Verdict {
  const P = p * q,
    S2 = p + q;
  if (P === c && S2 === b) return { ok: true, msg: '' };
  if ((p === b && q === c) || (p === c && q === b)) {
    E('direkt');
    return {
      msg: `Du hast die Zahlen ${Nn(b)} und ${Nn(c)} aus dem Term direkt in die Klammern geschrieben. Gesucht sind zwei <b>neue</b> Zahlen: mal gerechnet ${Nn(c)}, plus gerechnet ${Nn(b)}.`,
    };
  }
  if (P === c) {
    E('summe');
    return {
      msg: `Das Produkt stimmt: ${Nn(p)} · ${Nn(q)} = ${Nn(c)}. Aber ${Nn(p)} + ${Nn(q)} = ${Nn(S2)}, gesucht ist ${Nn(b)}. Probiere eine andere Zerlegung von ${Nn(c)}.`,
    };
  }
  if (S2 === b) {
    E('produkt');
    return {
      msg: `Die Summe stimmt: ${Nn(p)} + ${Nn(q)} = ${Nn(b)}. Aber ${Nn(p)} · ${Nn(q)} = ${Nn(P)}, gesucht ist ${Nn(c)}.`,
    };
  }
  E('beide');
  return {
    msg: `${Nn(p)} · ${Nn(q)} = ${Nn(P)} und ${Nn(p)} + ${Nn(q)} = ${Nn(S2)}. Gesucht ist: mal ${Nn(c)}, plus ${Nn(b)}. Tipp: Zerlege ${Nn(c)} der Reihe nach.`,
  };
}

export type Parsed =
  | { kind: 'empty' }
  | { kind: 'bad' }
  | { kind: 'sum' }
  | { kind: 'badVar'; v: string }
  | { kind: 'plus'; p: number; q: number }
  | { kind: 'prod'; p: number; q: number; twice: boolean };

/** Liest eine Eingabe wie «(x+3)(x−4)», «(x+5)^2» oder «(x+3)+(x+4)». */
export function parseProd(str: string, v: string): Parsed {
  const s = str
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[·*×⋅]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/\^2/g, '²');
  if (!s) return { kind: 'empty' };
  const bi = (x: string): { L: string; n: number } | null => {
    let m = x.match(/^([a-z])([+-])(\d+)$/);
    if (m) return { L: m[1], n: (m[2] === '-' ? -1 : 1) * +m[3] };
    m = x.match(/^([+-]?)(\d+)\+([a-z])$/);
    if (m) return { L: m[3], n: (m[1] === '-' ? -1 : 1) * +m[2] };
    return null;
  };
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^\(([^()]+)\)\(([^()]+)\)$/))) {
    const A = bi(m[1]),
      B = bi(m[2]);
    if (!A || !B) return { kind: 'bad' };
    if (A.L !== v || B.L !== v) return { kind: 'badVar', v: A.L !== v ? A.L : B.L };
    return { kind: 'prod', p: A.n, q: B.n, twice: A.n === B.n };
  }
  if ((m = s.match(/^\(([^()]+)\)²$/))) {
    const A = bi(m[1]);
    if (!A) return { kind: 'bad' };
    if (A.L !== v) return { kind: 'badVar', v: A.L };
    return { kind: 'prod', p: A.n, q: A.n, twice: false };
  }
  if ((m = s.match(/^\(([^()]+)\)\+\(([^()]+)\)$/))) {
    const A = bi(m[1]),
      B = bi(m[2]);
    if (A && B) return { kind: 'plus', p: A.n, q: B.n };
    return { kind: 'bad' };
  }
  if (!s.includes('(')) return { kind: 'sum' };
  return { kind: 'bad' };
}

/** «(x + 3)(x + 4) = x² + 4x + 3x + 12 = x² + 7x + 12» */
export const probeTxt = (v: string, p: number, q: number): string =>
  `${M(prod(v, p, q))} = ${M(`${v}²${lin(v, q)}${lin(v, p)}${sg(p * q)}`)} = ${M(tri(v, p + q, p * q))}`;

/** Prüft eine Produkt-Eingabe gegen x² + bx + c. */
export function checkProd(str: string, t: { v: string; b: number; c: number }): Verdict {
  const { v, b, c } = t,
    r = parseProd(str, v);
  switch (r.kind) {
    case 'empty':
      return { soft: true, msg: 'Schreibe zuerst ein Produkt hin.' };
    case 'badVar':
      return { soft: true, msg: `In dieser Aufgabe heisst die Variable ${T(v)}, nicht ${T(r.v)}.` };
    case 'sum':
      return {
        soft: true,
        msg: `Das ist eine Summe. Gesucht ist ein <b>Produkt</b> aus zwei Klammern, z.&nbsp;B. ${M(`(${v} + 3)(${v} + 4)`)}.`,
      };
    case 'bad':
      return {
        soft: true,
        msg: `Das kann ich nicht lesen. Schreibe so: ${M(`(${v} + 3)(${v} + 4)`)}. Für ein Quadrat geht auch ${M(`(${v} + 5)²`)} oder (${T(v)} + 5)^2.`,
      };
    case 'plus':
      E('plus');
      return {
        msg: 'Zwischen den Klammern steht ein Plus. Faktorisieren heisst aber: ein <b>Produkt</b> schreiben. Die Klammern werden <b>multipliziert</b>.',
      };
  }
  const J = judge(r.p, r.q, b, c);
  if (!J.ok) return { msg: J.msg };
  let m = `<p><span class="ok">Richtig!</span> ${M(tri(v, b, c))} = ${M(prod(v, r.p, r.q))}</p><p>Probe: ${probeTxt(v, r.p, r.q)} <span class="ok">${CK}</span></p>`;
  if (r.twice) m += `<p class="note">Kürzer geschrieben: ${M(prod(v, r.p, r.p))}. Das Rechteck ist ein Quadrat.</p>`;
  return { ok: true, msg: m };
}
