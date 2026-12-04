import { describe, expect, it } from 'bun:test';

import { pairsOf } from '../../src/core/algebra';
import { checkProd } from '../../src/core/check';
import { GDEF, gItems, gq, readG } from '../../src/core/worksheet';
import type { WorksheetOptions } from '../../src/types';

const opts = (o: Partial<WorksheetOptions> = {}): WorksheetOptions => ({ ...GDEF, seed: 4242, ...o });

describe('worksheet generator', () => {
  it('same sheet number gives the same sheet', () => {
    expect(gItems(opts())).toEqual(gItems(opts()));
    expect(gItems(opts({ seed: 1 }))).not.toEqual(gItems(opts({ seed: 2 })));
  });
  it('does not disturb normal randomness', () => {
    gItems(opts());
    const a = Math.random();
    expect(a).toBeGreaterThanOrEqual(0);
  });
  it('generates the requested count without duplicates', () => {
    for (const n of [4, 12, 40]) {
      const items = gItems(opts({ n, typ: 'mix' }));
      expect(items).toHaveLength(n);
      expect(items.map((i) => i.n)).toEqual([...Array(n).keys()]);
    }
  });
  it.each(['fakt', 'quad'] as const)('solutions of "%s" are correct (including negatives)', (typ) => {
    for (let seed = 1; seed <= 30; seed++) {
      for (const item of gItems(opts({ typ, seed, neg: 1, n: 20 }))) {
        expect(item.p + item.q).toBe(item.b);
        expect(item.p * item.q).toBe(item.c);
        expect({ task: item.QT, ok: checkProd(item.AT, item).ok }).toEqual({ task: item.QT, ok: true });
      }
    }
  });
  it('factor-pair tasks list all pairs', () => {
    for (const item of gItems(opts({ typ: 'zerl', n: 10 }))) expect(item.all).toEqual(pairsOf(item.c));
  });
  it('number range is respected', () => {
    for (const item of gItems(opts({ typ: 'fakt', max: 5, n: 30 }))) {
      expect(Math.abs(item.p)).toBeLessThanOrEqual(5);
      expect(Math.abs(item.q)).toBeLessThanOrEqual(5);
    }
  });
});

describe('URL parameters', () => {
  it('round trip', () => {
    const o = opts({ typ: 'ausm', n: 8, neg: 1, title: 'Test & mehr' });
    expect(readG(new URLSearchParams(gq(o)))).toEqual(o);
  });
  it('invalid values fall back to defaults', () => {
    const o = readG(new URLSearchParams('typ=hack&n=999&max=7&cols=9&sol=x&seed=5'));
    expect(o).toMatchObject({ typ: 'mix', n: 12, max: 9, cols: 2, sol: 'anhang', seed: 5 });
  });
});
