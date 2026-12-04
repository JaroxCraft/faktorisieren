import type { Life } from './lifecycle';

/** Shared state of one chaos run. Every startChaos() gets a fresh one. */
export interface Base {
  life: Life;
  H: HTMLElement;
  /** prefers-reduced-motion at start */
  RM: boolean;
  state: {
    /** Sound on? */
    snd: boolean;
    /** Aura points */
    aura: number;
  };
}
