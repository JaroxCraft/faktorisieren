import { app } from './state';
import { $ } from '../core/dom';
import { isMac, tipA } from '../core/format';
import { stats } from '../data/stats';
import { ic, type IconName } from '../ui/icons';
import { hideTip } from '../ui/overlays';
import { viewDash } from '../views/dashboard';
import { viewWissen } from '../views/knowledge';
import { viewSettings } from '../views/settings';
import { viewTraining } from '../views/training';
import { viewGen } from '../views/worksheet';

export type ViewId = 'uebersicht' | 'training' | 'generator' | 'wissen' | 'einstellungen';
export const VIEWS: { id: ViewId; l: string; i: IconName }[] = [
  { id: 'uebersicht', l: 'Übersicht', i: 'home' },
  { id: 'training', l: 'Training', i: 'target' },
  { id: 'generator', l: 'Arbeitsblatt', i: 'sheet' },
  { id: 'wissen', l: 'Wissen', i: 'book' },
  { id: 'einstellungen', l: 'Einstellungen', i: 'sliders' },
];
export function renderSide() {
  const st = stats();
  $('#nav').innerHTML = VIEWS.map(
    (v) =>
      `<a class="nv" href="#/${v.id}"${v.id === app.curView ? ' aria-current="page"' : ''}>${ic(v.i)}<span>${v.l}</span>${v.id === 'training' && st.due.length ? `<span class="bd" ${tipA(`${st.due.length} Aufgaben zum Wiederholen fällig`)}>${st.due.length}</span>` : ''}</a>`,
  ).join('');
}
/** Zu einer Route wechseln, z. B. go('#/training/stufe/2'). Funktioniert auch, wenn die Adresszeile gesperrt ist. */
export function go(h: string): void {
  app.ROUTE = h;
  app.navLock = true;
  try {
    if (location.hash !== h) location.hash = h;
  } catch (e) {}
  setTimeout(() => {
    app.navLock = false;
  }, 0);
  route();
}
export function parseHash() {
  const h = app.ROUTE.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  return { seg: path.split('/').filter(Boolean), q: new URLSearchParams(qs || '') };
}
export function route() {
  const { seg, q } = parseHash();
  let v = seg[0] || 'uebersicht';
  if (!VIEWS.some((x) => x.id === v)) v = 'uebersicht';
  const changed = v !== app.curView;
  app.curView = v;
  renderSide();
  hideTip();
  if (v === 'uebersicht') viewDash();
  else if (v === 'training') viewTraining(seg);
  else if (v === 'generator') viewGen(q);
  else if (v === 'wissen') viewWissen();
  else viewSettings();
  document.title = `Faktorisieren · ${VIEWS.find((x) => x.id === v)!.l}`;
  if (changed) window.scrollTo({ top: 0 });
}
export const topbar = (title: string, extra = ''): string =>
  `<div class="topbar"><h1>${title}</h1>${extra}<button class="search" data-cmd="palette" aria-label="Befehle suchen" ${tipA(`Suchen <kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd>`)}>${ic('search')}</button></div>`;

export function init(): void {
  app.ROUTE = location.hash || '#/uebersicht';
}
