import { PATCHNOTES, VERSION } from '../content/patchnotes';
import { REPO_URL } from '../core/constants';
import { topbar } from '../app/router';
import { app } from '../app/state';
import { DAY } from '../core/constants';
import { $ } from '../core/dom';
import { LS } from '../core/env';
import { isMac } from '../core/format';
import { pick, rand, rnd, withSeed } from '../core/rng';
import type { Result } from '../types';
import { stats } from '../data/stats';
import { save } from '../data/store';
import { LV, termOf } from '../training/levels';
import { ic } from '../ui/icons';

export const KEYS: [string, string][] = [
  [`${isMac ? '⌘' : 'Ctrl'} K`, 'Befehle suchen'],
  ['/', 'Befehle suchen'],
  ['?', 'Tastenkürzel zeigen'],
  ['Enter', 'Prüfen / nächste Aufgabe'],
  ['g dann ü / t / a / w / e', 'Zu Übersicht, Training, Arbeitsblatt, Wissen, Einstellungen'],
  ['1 – 7', 'Stufe öffnen (im Training)'],
  ['Esc', 'Dialog schliessen'],
];
export function viewSettings(): void {
  const t = app.store.set.theme;
  $('#main').innerHTML =
    topbar('Einstellungen') +
    `<div class="set">
   <section class="panel"><h2>Darstellung</h2><div class="seg" role="radiogroup" aria-label="Farbschema">${(
     [
       ['system', 'monitor', 'System'],
       ['light', 'sun', 'Hell'],
       ['dark', 'moon', 'Dunkel'],
     ] as const
   )
     .map(([v, i, l]) => `<button data-cmd="theme" data-v="${v}" aria-pressed="${t === v}">${ic(i)}${l}</button>`)
     .join('')}</div>
     <label class="chk"><input type="checkbox" id="chaosC"${app.store.set.chaos ? ' checked' : ''}>Chaos-Modus 🔥 <span class="note">(Farben, Popups, Geräusche, Rechti)</span></label></section>
   <section class="panel"><h2>Tagesziel</h2><div class="row"><div class="stepper"><button data-cmd="goal" data-d="-1" aria-label="Ziel verringern">−</button><output id="goalO">${app.store.set.goal}</output><button data-cmd="goal" data-d="1" aria-label="Ziel erhöhen">+</button></div><span class="note">Aufgaben pro Tag</span></div></section>
   <section class="panel"><h2>Speichern</h2>
     <label class="chk"><input type="checkbox" id="persistC"${app.persist ? ' checked' : ''}${LS ? '' : ' disabled'}>Fortschritt in diesem Browser speichern</label>
     <p class="note" style="margin:0">${LS ? 'Aus: Alles gilt nur, bis du die Seite schliesst. Nichts verlässt dein Gerät.' : 'In dieser Umgebung (z.&nbsp;B. Teams oder eine Vorschau) ist Speichern nicht möglich. Sichere deinen Stand mit dem Fortschritt-Code.'}</p>
     <div class="row"><button class="btn s quiet" data-cmd="${stats().sample ? 'unsample' : 'sample'}">${ic('spark')}${stats().sample ? 'Beispieldaten entfernen' : 'Beispieldaten laden'}</button><button class="btn s danger" data-cmd="reset">${ic('trash')}Fortschritt löschen</button></div></section>
   <section class="panel" id="codeP"><h2>Fortschritt-Code</h2><p class="note" style="margin:0">Funktioniert überall: Code kopieren, irgendwo ablegen und später hier wieder einfügen.</p>
     <div class="row"><button class="btn s quiet" data-cmd="showCode">${ic('copy')}Code erzeugen</button><button class="btn s quiet" data-cmd="loadCode">${ic('upload')}Code laden</button></div>
     <textarea id="codeT" class="codebox" rows="4" placeholder="FAKT3:…" aria-label="Fortschritt-Code" spellcheck="false"></textarea></section>
   <section class="panel"><h2>Projekt</h2><p class="note" style="margin:0">Der Quellcode ist öffentlich. Dort kannst du Fehler melden oder Ideen vorschlagen.</p>
     <div class="row"><a class="btn s quiet" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${ic('github')}Auf GitHub ansehen</a></div></section>
   <section class="panel"><h2>Neuigkeiten <span class="note">v${VERSION}</span></h2><div class="news" tabindex="0" aria-label="Änderungen">${PATCHNOTES.map(({ version: v, title: t, items }) => `<section><h3><span>v${v}</span>${t}</h3><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></section>`).join('')}</div></section>
   <section class="panel"><h2>Tastenkürzel</h2><div class="keys">${KEYS.map(
     ([k, l]) =>
       `<span>${k
         .split(' dann ')
         .map((x) => `<kbd>${x}</kbd>`)
         .join(' dann ')}</span><span class="note">${l}</span>`,
   ).join('')}</div></section>
  </div>`;
}
export function applyTheme(): void {
  const t = app.store.set.theme;
  if (t === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  $<HTMLMetaElement>('#themeColor').content = dark ? '#0e131a' : '#ffffff';
}
/** Sample data over 14 days (deterministic) so the overview has something to show. */
export function sampleData(): void {
  const now = Date.now();
  withSeed(42, () => {
    for (let d = 13; d >= 0; d--) {
      if (d % 5 === 3) continue;
      const n = d === 0 ? 4 : rnd(3, 13);
      for (let k = 0; k < n; k++) {
        const prog = (13 - d) / 13,
          lv = Math.max(0, Math.min(6, Math.floor(prog * 6.4) - rnd(0, 1)));
        const t = LV[lv].gen(rnd(0, 4));
        const u = rand(),
          pa = 0.45 + 0.4 * prog;
        const r: Result = u < pa ? 'a' : u < pa + 0.3 ? 'b' : 'c';
        const pool = ['summe', 'produkt', 'direkt', 'beide', 'plus', 'quadrat', 'unvollst'];
        const e = r === 'a' ? [] : [pick(pool.slice(0, r === 'c' ? 7 : 4))];
        const ts = now - d * DAY - rnd(0, 6) * 36e5 - rnd(0, 59) * 6e4;
        app.store.log.push({
          t: Math.min(ts, now - 6e4),
          lv,
          i: rnd(0, 4),
          r,
          term: termOf(lv, t),
          ms: rnd(9, 70) * 1000,
          e,
          s: 1,
        });
      }
    }
  });
  app.store.log.sort((a, b) => a.t - b.t);
  app.store.rev.push(
    { id: 's1', lv: 1, i: 2, box: 1, due: now - 6e4, s: 1 },
    { id: 's2', lv: 3, i: 3, box: 1, due: now - 3e5, s: 1 },
    { id: 's3', lv: 4, i: 1, box: 2, due: now + DAY, s: 1 },
  );
  save();
}

export function init(): void {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
}
