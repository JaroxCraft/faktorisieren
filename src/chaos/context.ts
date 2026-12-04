import type { Life } from './lifecycle';

/** Gemeinsamer Zustand eines Chaos-Laufs. Jeder startChaos() bekommt einen frischen. */
export interface Base {
  life: Life;
  H: HTMLElement;
  /** prefers-reduced-motion beim Start */
  RM: boolean;
  state: {
    /** Ton an? */
    snd: boolean;
    /** Aura-Punkte */
    aura: number;
  };
}
