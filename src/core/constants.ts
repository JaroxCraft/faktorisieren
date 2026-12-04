/** Aufgaben pro Stufe */
export const N = 5;
/** Farben der vier Teilflächen im Rechteck (wie im Hefteintrag) */
export const COL = { g: 'var(--green)', l: 'var(--lila)', p: 'var(--pink)', o: 'var(--orange)' } as const;
export type RectPart = keyof typeof COL;
export const VARS = ['a', 'b', 'y', 'm', 'n'];
export const DAY = 864e5;
