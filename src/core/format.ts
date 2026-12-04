/** Set variables (lower-case letters) in STIX italic. */
export const T = (s: string | number): string => String(s).replace(/([a-z])/g, '<i class="v">$1</i>');
/** Math expression that does not wrap. */
export const M = (s: string | number): string => `<span class="m">${T(s)}</span>`;
/** like T, but for SVG text */
export const SV = (s: string | number): string => String(s).replace(/([a-z])/g, '<tspan class="vi">$1</tspan>');
export const esc = (s: string | number): string =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Tooltip attribute (HTML allowed) */
export const tipA = (h: string): string => `data-tip="${esc(h)}"`;

export function fmtDur(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
const pct = new Intl.NumberFormat('de-CH', { style: 'percent', maximumFractionDigits: 0 });
export const fmtPct = (x: number | null | undefined): string => (x == null ? '—' : pct.format(x));
const nf = new Intl.NumberFormat('de-CH');
export const fmtNum = (n: number): string => nf.format(n);
export const fDate = new Intl.DateTimeFormat('de-CH', { weekday: 'short', day: 'numeric', month: 'numeric' });
export const fWd = new Intl.DateTimeFormat('de-CH', { weekday: 'short' });
export const fTime = new Intl.DateTimeFormat('de-CH', { hour: '2-digit', minute: '2-digit' });
export const fRel = new Intl.RelativeTimeFormat('de-CH', { numeric: 'auto' });

/** "in 5 Minuten", "morgen", … or "jetzt" (German UI text) */
export function relT(t: number): string {
  const d = t - Date.now();
  if (d <= 0) return 'jetzt';
  const h = d / 36e5;
  return h < 1
    ? fRel.format(Math.max(1, Math.round(d / 6e4)), 'minute')
    : h < 24
      ? fRel.format(Math.round(h), 'hour')
      : fRel.format(Math.round(h / 24), 'day');
}
/** Local date as YYYY-MM-DD */
export function dayKey(t: number | Date): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const isMac =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
