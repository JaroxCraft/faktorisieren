import { describe, expect, it } from 'bun:test';

import { lin, num, pairsOf, prod, snum, tri } from '../../src/core/algebra';

describe('notation', () => {
  it('trinomial with signs and ones', () => {
    expect(tri('x', 7, 12)).toBe('x² + 7x + 12');
    expect(tri('x', -7, 12)).toBe('x² − 7x + 12');
    expect(tri('a', 1, -6)).toBe('a² + a − 6');
    expect(tri('x', 0, -9)).toBe('x² − 9');
    expect(lin('x', -1)).toBe(' − x');
  });
  it('product and square', () => {
    expect(prod('x', 3, 4)).toBe('(x + 3)(x + 4)');
    expect(prod('x', -3, 3)).toBe('(x − 3)(x + 3)');
    expect(prod('y', 5, 5)).toBe('(y + 5)²');
  });
  it('numbers from inputs', () => {
    expect(num(' 12 ')).toBe(12);
    expect(num('-3')).toBeNull();
    expect(num('')).toBeNull();
    expect(snum('−7')).toBe(-7);
    expect(snum('+4')).toBe(4);
    expect(snum('x')).toBeNull();
  });
});

describe('pairsOf', () => {
  it('finds every factor pair exactly once', () => {
    expect(pairsOf(12)).toEqual([
      [1, 12],
      [2, 6],
      [3, 4],
    ]);
    expect(pairsOf(36)).toEqual([
      [1, 36],
      [2, 18],
      [3, 12],
      [4, 9],
      [6, 6],
    ]);
    expect(pairsOf(13)).toEqual([[1, 13]]);
  });
  it('every pair multiplies to the number', () => {
    for (let c = 1; c <= 200; c++) for (const [a, b] of pairsOf(c)) expect(a * b).toBe(c);
  });
});
