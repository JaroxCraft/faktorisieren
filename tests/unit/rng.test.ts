import { describe, expect, it } from 'bun:test';

import { mulberry, pr, rnd, withSeed } from '../../src/core/rng';

describe('randomness', () => {
  it('mulberry is deterministic and in [0, 1)', () => {
    const a = mulberry(7),
      b = mulberry(7);
    for (let i = 0; i < 1000; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
  it('withSeed yields reproducible sequences', () => {
    const run = () => withSeed(99, () => [rnd(1, 9), rnd(1, 9), ...pr(1, 9)]);
    expect(run()).toEqual(run());
  });
  it('pr returns two different ascending numbers', () => {
    for (let i = 0; i < 200; i++) {
      const [a, b] = pr(1, 3);
      expect(a).toBeLessThan(b);
    }
  });
});
