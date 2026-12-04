/** Erstes passendes Element. Wirft nicht; fehlende Elemente sind ein Programmierfehler und fallen in den E2E-Tests auf. */
export function $<T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T {
  return root.querySelector(sel) as T;
}
export function $$<T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] {
  return [...root.querySelectorAll<T>(sel)];
}
/** Eingabefeld (input, textarea, select). */
export const $in = (sel: string, root: ParentNode = document) => $<HTMLInputElement>(sel, root);
/** Ziel eines Events als HTMLElement. */
export const tgt = (e: Event) => e.target as HTMLElement;
