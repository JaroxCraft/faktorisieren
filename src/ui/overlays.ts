import { chaosOn, toggleChaos } from '../app/chaos-toggle';
import { doSample, setTheme, unsample } from '../app/actions';
import { VIEWS, go } from '../app/router';
import { app } from '../app/state';
import { $, $in, tgt } from '../core/dom';
import { LS } from '../core/env';
import { GDEF, GT, gq } from '../core/worksheet';
import { stats } from '../data/stats';
import { setPersist } from '../data/store';
import { LV } from '../training/levels';
import { ic, type IconName } from './icons';
import type { WorksheetType } from '../types';
import { KEYS, viewSettings } from '../views/settings';

/* Fetch DOM elements lazily so the module can be imported without a DOM (unit tests). */
const tipEl = () => $('#tip');
let tipFor: Element | null = null;
export function showTip(el: Element): void {
  const tip = tipEl();
  const h = el.getAttribute('data-tip');
  if (!h) return;
  tipFor = el;
  tip.innerHTML = h;
  tip.classList.add('on');
  const r = el.getBoundingClientRect(),
    w = tip.offsetWidth,
    hh = tip.offsetHeight;
  let x = r.left + r.width / 2 - w / 2;
  x = Math.max(8, Math.min(innerWidth - w - 8, x));
  let y = r.top - hh - 8;
  if (y < 8) y = r.bottom + 8;
  tip.style.left = x + 'px';
  tip.style.top = y + 'px';
}
export function hideTip(): void {
  tipFor = null;
  tipEl()?.classList.remove('on');
}
export interface ToastOptions {
  icon?: IconName;
  ms?: number;
  action?: { label: string; fn: () => void };
}
/** Short message at the bottom right, optionally with an action (e.g. "Rückgängig"). */
export function toast(msg: string, { icon = 'check', action, ms = 4000 }: ToastOptions = {}): void {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${ic(icon)}<span>${msg}</span>`;
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.onclick = () => {
      action.fn();
      close();
    };
    t.append(b);
  }
  $('#toasts').append(t);
  const tm = setTimeout(close, ms);
  function close() {
    clearTimeout(tm);
    t.classList.add('out');
    setTimeout(() => t.remove(), 200);
  }
}
const pal = () => $<HTMLDialogElement>('#pal'),
  palIn = () => $in('#palIn'),
  palList = () => $('#palList');
export interface Command {
  l: string;
  i: IconName;
  h: string;
  run: () => void;
}
let palSel = 0,
  palItems: Command[] = [];
/** All commands of the command palette */
export function cmds(): Command[] {
  const st = stats(),
    go2 = (h: string) => () => go(h);
  return [
    ...VIEWS.map((v) => ({ l: v.l, i: v.i, h: 'Ansicht', run: go2('#/' + v.id) })),
    ...LV.map((l, j) => ({
      l: `Stufe ${j + 1}: ${l.name}`,
      i: 'target' as const,
      h: 'Training',
      run: go2(`#/training/stufe/${j + 1}`),
    })),
    { l: 'Smart-Mix starten', i: 'mix' as const, h: 'Training', run: go2('#/training/mix') },
    {
      l: `Wiederholen (${st.due.length} fällig)`,
      i: 'repeat' as const,
      h: 'Training',
      run: go2('#/training/wiederholen'),
    },
    {
      l: 'Neues Arbeitsblatt',
      i: 'dice' as const,
      h: 'Arbeitsblatt',
      run: () => go('#/generator?' + gq({ ...GDEF, seed: 1000 + Math.floor(Math.random() * 9000) })),
    },
    ...(Object.entries(GT) as [WorksheetType, string][])
      .filter(([k]) => k !== 'mix')
      .map(([k, l]) => ({
        l: `Arbeitsblatt: ${l}`,
        i: 'sheet' as const,
        h: 'Arbeitsblatt',
        run: () => go('#/generator?' + gq({ ...GDEF, typ: k, seed: 1000 + Math.floor(Math.random() * 9000) })),
      })),
    { l: 'Rechteck-Labor', i: 'grid' as const, h: 'Wissen', run: go2('#/wissen') },
    {
      l: 'Zerlegungs-Rechner',
      i: 'calc' as const,
      h: 'Wissen',
      run: () => {
        go('#/wissen');
        setTimeout(() => $('#cN')?.focus(), 50);
      },
    },
    { l: 'Hell', i: 'sun' as const, h: 'Darstellung', run: () => setTheme('light') },
    { l: 'Dunkel', i: 'moon' as const, h: 'Darstellung', run: () => setTheme('dark') },
    { l: 'System-Farbschema', i: 'monitor' as const, h: 'Darstellung', run: () => setTheme('system') },
    {
      l: 'Fortschritt-Code',
      i: 'copy' as const,
      h: 'Daten',
      run: () => {
        go('#/einstellungen');
        setTimeout(() => $('#codeP')?.scrollIntoView({ block: 'center' }), 50);
      },
    },
    ...(LS
      ? [
          {
            l: app.persist ? 'Speichern ausschalten' : 'Fortschritt speichern',
            i: (app.persist ? 'trash' : 'download') as IconName,
            h: 'Daten',
            run: () => {
              setPersist(!app.persist);
              if (app.curView === 'einstellungen') viewSettings();
            },
          },
        ]
      : []),
    st.sample
      ? { l: 'Beispieldaten entfernen', i: 'trash' as const, h: 'Daten', run: unsample }
      : { l: 'Beispieldaten laden', i: 'spark' as const, h: 'Daten', run: doSample },
    {
      l: chaosOn() ? 'Chaos-Modus ausschalten' : 'Chaos-Modus einschalten 🔥',
      i: 'flame' as const,
      h: 'Darstellung',
      run: () => void toggleChaos(),
    },
    { l: 'Tastenkürzel', i: 'keyboard' as const, h: 'Hilfe', run: openKeys },
  ];
}
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
export function palRender(): void {
  const q = norm(palIn().value.trim()),
    words = q.split(/\s+/).filter(Boolean);
  palItems = cmds().filter((c) => words.every((w) => norm(c.l + ' ' + c.h).includes(w)));
  palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
  palList().innerHTML = palItems.length
    ? palItems
        .map(
          (c, j) =>
            `<li role="option" id="po${j}" aria-selected="${j === palSel}" data-j="${j}">${ic(c.i)}<span>${c.l}</span><small>${c.h}</small></li>`,
        )
        .join('')
    : '<div class="nores">Nichts gefunden.</div>';
  palIn().setAttribute('aria-activedescendant', palItems.length ? 'po' + palSel : '');
  $('#po' + palSel)?.scrollIntoView({ block: 'nearest' });
}
export function openPal(): void {
  if (pal().open) return;
  palIn().value = '';
  palSel = 0;
  palRender();
  pal().showModal();
  palIn().focus();
}
export function palOpen(): boolean {
  return pal().open;
}
function runPal(j: number): void {
  const c = palItems[j];
  if (!c) return;
  pal().close();
  c.run();
}
export function openKeys(): void {
  $('#keysBody').innerHTML = KEYS.map(
    ([k, l]) =>
      `<span>${k
        .split(' dann ')
        .map((x) => `<kbd>${x}</kbd>`)
        .join(' dann ')}</span><span class="note">${l}</span>`,
  ).join('');
  $<HTMLDialogElement>('#keys').showModal();
}

export function init(): void {
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = tgt(e).closest('[data-tip]');
    if (el && el !== tipFor) showTip(el);
    else if (!el && tipFor) hideTip();
  });
  document.addEventListener('focusin', (e) => {
    const el = tgt(e).closest?.('[data-tip]');
    if (el && tgt(e).matches(':focus-visible')) showTip(el);
    else hideTip();
  });
  document.addEventListener('focusout', hideTip);
  window.addEventListener('scroll', hideTip, { passive: true });
  palIn().addEventListener('input', () => {
    palSel = 0;
    palRender();
  });
  palIn().addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      palSel = Math.min(palItems.length - 1, palSel + 1);
      palRender();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      palSel = Math.max(0, palSel - 1);
      palRender();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runPal(palSel);
    }
  });
  palList().addEventListener('click', (e) => {
    const li = tgt(e).closest('li');
    if (li) runPal(+li.dataset.j!);
  });
  pal().addEventListener('click', (e) => {
    if (tgt(e) === pal()) pal().close();
  });
  $<HTMLDialogElement>('#keys').addEventListener('click', (e) => {
    if (tgt(e) === $<HTMLDialogElement>('#keys')) $<HTMLDialogElement>('#keys').close();
  });
}
