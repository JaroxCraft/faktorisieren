/** First matching element. Does not throw; missing elements are programming errors and show up in the E2E tests. */
export function $<T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T {
  return root.querySelector(sel) as T;
}
export function $$<T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] {
  return [...root.querySelectorAll<T>(sel)];
}
/** Form field (input, textarea, select). */
export const $in = (sel: string, root: ParentNode = document) => $<HTMLInputElement>(sel, root);
/** Event target as HTMLElement. */
export const tgt = (e: Event) => e.target as HTMLElement;
