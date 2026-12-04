/** Tasks per level */
export const N = 5;
/** Colours of the four sub-areas of the rectangle (as in the students' notebook) */
export const COL = { g: 'var(--green)', l: 'var(--lila)', p: 'var(--pink)', o: 'var(--orange)' } as const;
export type RectPart = keyof typeof COL;
export const VARS = ['a', 'b', 'y', 'm', 'n'];
export const DAY = 864e5;
/** Source code of the project (linked from the sidebar and the settings). */
export const REPO_URL = 'https://github.com/JaroxCraft/faktorisieren';
