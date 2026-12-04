import type { Life } from './lifecycle';

/** Chaos-Stufe: der Regler ist abgeschafft, es gilt immer die volle Stufe. */
export const L: number = 11;

/** Zufallszahl zwischen a und b. */
export const r = (a: number, b: number): number => a + Math.random() * (b - a);
/** Zufälliges Element. */
export const pk = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)] as T;

export const $c = <T extends Element = HTMLElement>(s: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(s);
export const $$c = <T extends Element = HTMLElement>(s: string, root: ParentNode = document): T[] => [
  ...root.querySelectorAll<T>(s),
];
/** Wie $c, aber das Element muss existieren (sonst Programmierfehler). */
export function need<T extends Element = HTMLElement>(s: string, root: ParentNode = document): T {
  const e = root.querySelector<T>(s);
  if (!e) throw new Error('Chaos: Element fehlt: ' + s);
  return e;
}
export function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const x = c.getContext('2d');
  if (!x) throw new Error('Chaos: kein Canvas-2D');
  return x;
}

/** Tippt die Person gerade, oder ist ein Dialog offen? Dann warten Popups und Sprüche. */
export function busy(): boolean {
  const a = document.activeElement;
  return (
    !!(a && a.matches('input[type=text],input:not([type]),textarea') && !a.closest('#c-dlg')) ||
    !!$c<HTMLDialogElement>('#pal')?.open ||
    !!$c<HTMLDialogElement>('#keys')?.open ||
    !!$c<HTMLDialogElement>('#c-dlg')?.open
  );
}

/** Element aus einem Tag mit Klasse. */
export function mk<K extends keyof HTMLElementTagNameMap>(tag: K, cls = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

/** HTML einfügen (wie insertAdjacentHTML) und die neuen Elemente für stop() merken. */
export function insert(
  life: Life,
  parent: Element,
  where: 'beforeend' | 'afterbegin' | 'afterend',
  html: string,
): Element[] {
  const t = document.createElement('template');
  t.innerHTML = html;
  const els = [...t.content.children];
  if (where === 'beforeend') parent.append(t.content);
  else if (where === 'afterbegin') parent.prepend(t.content);
  else parent.after(t.content);
  for (const e of els) life.add(e);
  return els;
}

/** Ziel eines Events als Element (oder null). */
export const tEl = (e: Event): Element | null => (e.target instanceof Element ? e.target : null);
