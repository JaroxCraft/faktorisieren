import { describe, expect, it } from 'vitest';

import { mulberry, pr, rnd, withSeed } from '../../src/core/rng';

describe('Zufall', () => {
  it('mulberry ist deterministisch und in [0, 1)', () => {
    const a = mulberry(7),
      b = mulberry(7);
    for (let i = 0; i < 1000; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
  it('withSeed liefert reproduzierbare Folgen', () => {
    const run = () => withSeed(99, () => [rnd(1, 9), rnd(1, 9), ...pr(1, 9)]);
    expect(run()).toEqual(run());
  });
  it('pr liefert zwei verschiedene, aufsteigende Zahlen', () => {
    for (let i = 0; i < 200; i++) {
      const [a, b] = pr(1, 3);
      expect(a).toBeLessThan(b);
    }
  });
});
