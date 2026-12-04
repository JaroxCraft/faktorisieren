import { COL, type RectPart } from '../core/constants';
import { SV, esc } from '../core/format';

type Side = number | '?' | null | undefined;
export interface RectOptions {
  lab?: Partial<Record<RectPart, string>>;
  aria?: string;
}

/** Rechteck (x + w)(x + h) als SVG, in vier Teilflächen. */
export function rect(v: string, w: Side, h: Side, o: RectOptions = {}): string {
  const U = (s: Side) => (s === '?' || s == null ? 3 : Math.max(s, 1.4)),
    VW = 440,
    VH = 330,
    ml = 46,
    mb = 40,
    mt = 8,
    mr = 8;
  const TW = 7 + U(w),
    TH = 7 + U(h),
    u = Math.min((VW - ml - mr) / TW, (VH - mt - mb) / TH);
  const ox = ml + (VW - ml - mr - TW * u) / 2,
    oy = mt + (VH - mt - mb - TH * u) / 2,
    base = oy + TH * u,
    X = 7 * u,
    Y = 7 * u,
    W = U(w) * u,
    H = U(h) * u;
  const C: { k: RectPart; x: number; y: number; w: number; h: number }[] = [
    { k: 'p', x: ox, y: oy, w: X, h: H },
    { k: 'o', x: ox + X, y: oy, w: W, h: H },
    { k: 'g', x: ox, y: oy + H, w: X, h: Y },
    { k: 'l', x: ox + X, y: oy + H, w: W, h: Y },
  ];
  const lab = o.lab || {};
  const r2 = (n: number) => Math.round(n * 100) / 100,
    tx = (x: number, y: number) => `style="transform:translate(${r2(x)}px,${r2(y)}px)"`;
  let s = `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(o.aria || 'Rechteck aus vier Teilflächen')}">`;
  C.forEach((c) => {
    s += `<rect x="${r2(c.x)}" y="${r2(c.y)}" width="${r2(c.w)}" height="${r2(c.h)}" style="x:${r2(c.x)}px;y:${r2(c.y)}px;width:${r2(c.w)}px;height:${r2(c.h)}px" fill="${COL[c.k]}" stroke="#13233a" stroke-width="1.5"/>`;
  });
  C.forEach((c) => {
    const L = lab[c.k] ?? '',
      fs = L === '' ? 12 : Math.max(12, Math.min(24, c.w / (String(L).length * 0.62 + 0.6), c.h / 1.9));
    s += `<text class="al" ${tx(c.x + c.w / 2, c.y + c.h / 2)} font-size="${r2(fs)}">${SV(L)}</text>`;
  });
  s += `<text class="sl" font-size="19" ${tx(ox + X / 2, base + 22)}>${SV(v)}</text><text class="sl" font-size="19" ${tx(ox + X + W / 2, base + 22)}>${w ?? '?'}</text>`;
  s += `<text class="sl" font-size="19" ${tx(ox - 20, oy + H + Y / 2)}>${SV(v)}</text><text class="sl" font-size="19" ${tx(ox - 20, oy + H / 2)}>${h ?? '?'}</text>`;
  return s + '</svg>';
}

/** Rechteck an Ort und Stelle umbauen, damit es per CSS-Transition weich mitwächst. */
export function paint(el: HTMLElement, html: string): void {
  const old = el.querySelector('svg'),
    t = document.createElement('div');
  t.innerHTML = html;
  const nw = t.firstElementChild!;
  if (!old || old.children.length !== nw.children.length) {
    el.innerHTML = html;
    return;
  }
  [...nw.children].forEach((n, i) => {
    const o = old.children[i];
    for (const a of n.attributes) o.setAttribute(a.name, a.value);
    if (n.tagName === 'text' && o.innerHTML !== n.innerHTML) o.innerHTML = n.innerHTML;
  });
  old.setAttribute('aria-label', nw.getAttribute('aria-label') ?? '');
}

export const fullLab = (v: string, p: number, q: number): Partial<Record<RectPart, string>> => ({
  g: v + '²',
  p: q + v,
  l: p + v,
  o: String(p * q),
});
