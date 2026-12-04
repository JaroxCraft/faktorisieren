import { beforeEach, describe, expect, it } from 'bun:test';

import { app } from '../../src/app/state';
import { checkProd, judge, parseProd } from '../../src/core/check';

beforeEach(() => {
  app.EC = null;
});

describe('parseProd', () => {
  it('reads different notations', () => {
    expect(parseProd('(x+3)(x+4)', 'x')).toEqual({ kind: 'prod', p: 3, q: 4, twice: false });
    expect(parseProd(' ( x − 3 ) · ( x + 3 ) ', 'x')).toEqual({ kind: 'prod', p: -3, q: 3, twice: false });
    expect(parseProd('(3+x)(4+x)', 'x')).toEqual({ kind: 'prod', p: 3, q: 4, twice: false });
    expect(parseProd('(x+5)^2', 'x')).toEqual({ kind: 'prod', p: 5, q: 5, twice: false });
    expect(parseProd('(x+5)²', 'x')).toEqual({ kind: 'prod', p: 5, q: 5, twice: false });
  });
  it('detects typical mistakes', () => {
    expect(parseProd('', 'x').kind).toBe('empty');
    expect(parseProd('x²+7x+12', 'x').kind).toBe('sum');
    expect(parseProd('(x+3)+(x+4)', 'x').kind).toBe('plus');
    expect(parseProd('(a+3)(a+4)', 'x')).toEqual({ kind: 'badVar', v: 'a' });
    expect(parseProd('(x+3)(x+', 'x').kind).toBe('bad');
  });
});

describe('judge', () => {
  it('correct', () => expect(judge(3, 4, 7, 12).ok).toBe(true));
  it('numbers copied from the term', () => {
    expect(judge(7, 12, 7, 12).ok).toBeFalsy();
    expect(app.EC).toBe('direkt');
  });
  it('product right, sum wrong', () => {
    judge(2, 6, 7, 12);
    expect(app.EC).toBe('summe');
  });
  it('sum right, product wrong', () => {
    judge(1, 6, 7, 12);
    expect(app.EC).toBe('produkt');
  });
});

describe('checkProd', () => {
  const t = { v: 'x', b: 7, c: 12 };
  it('correct answer in any order', () => {
    expect(checkProd('(x+3)(x+4)', t).ok).toBe(true);
    expect(checkProd('(x+4)(x+3)', t).ok).toBe(true);
  });
  it('sum instead of product is only a hint', () => {
    const r = checkProd('x²+7x+12', t);
    expect(r.ok).toBeFalsy();
    expect(r.soft).toBe(true);
  });
  it('plus between the brackets is a mistake', () => {
    const r = checkProd('(x+3)+(x+4)', t);
    expect(r.soft).toBeFalsy();
    expect(app.EC).toBe('plus');
  });
  it('with negatives', () => {
    expect(checkProd('(x−3)(x−4)', { v: 'x', b: -7, c: 12 }).ok).toBe(true);
  });
});
