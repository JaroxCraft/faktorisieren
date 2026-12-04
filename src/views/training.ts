import type { SessionMode } from '../types';
import { topbar } from '../app/router';
import { app } from '../app/state';
import { MK, head } from '../content/merk';
import { N } from '../core/constants';
import { $ } from '../core/dom';
import { fmtDur, relT, tipA } from '../core/format';
import { stats } from '../data/stats';
import { LV } from '../training/levels';
import { advance, newSess, startTask } from '../training/session';
import { CK, ic } from '../ui/icons';

export function renderLvNav() {
  const el = $('#lvnav');
  if (!el) return;
  el.innerHTML = LV.map((l, j) => {
    const d = app.store.lv[j].dots.filter(Boolean).length;
    return `<a class="lv${d >= N ? ' fin' : ''}${l.pro ? ' pro' : ''}" href="#/training/stufe/${j + 1}"${app.sess && app.sess!.mode === 'stufe' && app.sess!.lv === j ? ' aria-current="page"' : ''} ${tipA(`${l.title}${l.pro ? ' (Zusatz)' : ''}<br>${d} von ${N} gelöst`)}><span class="tn">${j + 1}</span><span class="lvt">${l.name}</span>${d >= N ? CK : ''}<span class="bar" aria-hidden="true"><i style="width:${(d / N) * 100}%"></i></span></a>`;
  }).join('');
}
export function viewTraining(seg: string[]): void {
  const sub = seg[1] || 'stufe';
  const mode: SessionMode = sub === 'mix' ? 'mix' : sub === 'wiederholen' ? 'wdh' : 'stufe';
  const lv = Math.min(LV.length, Math.max(1, parseInt(seg[2]) || app.store.set.lastLv + 1)) - 1;
  const keep =
    app.sess &&
    app.sess!.mode === mode &&
    (mode !== 'stufe' || app.sess!.lv === lv) &&
    app.sess!.k < app.sess!.items.length;
  if (!keep) newSess(mode, lv);
  else if (app.S && app.S!.solved) advance();
  const st = stats();
  const segH = `<nav class="seg" aria-label="Trainingsart"><a href="#/training/stufe/${(mode === 'stufe' ? lv : app.store.set.lastLv) + 1}"${mode === 'stufe' ? ' aria-current="page"' : ''}>${ic('target')}Stufen</a><a href="#/training/mix"${mode === 'mix' ? ' aria-current="page"' : ''} ${tipA('5 Aufgaben, gewichtet nach deinen unsicheren Stufen')}>${ic('mix')}Smart-Mix</a><a href="#/training/wiederholen"${mode === 'wdh' ? ' aria-current="page"' : ''}>${ic('repeat')}Wiederholen${st.due.length ? ` <span class="bd">${st.due.length}</span>` : ''}</a></nav>`;
  $('#main').innerHTML =
    topbar('Training', segH) +
    `${mode === 'stufe' ? '<nav class="lvnav" id="lvnav" aria-label="Stufen"></nav>' : ''}<div class="g2"><section class="panel task" aria-labelledby="lvTitle"><div class="top"><h2 id="lvTitle"></h2><div class="dots" id="dots" role="img"></div></div><div id="stage"></div></section><aside class="panel help" id="help" aria-label="Merkkasten"></aside></div>`;
  renderLvNav();
  if (mode === 'wdh' && !app.sess!.items.length) {
    const nx = st.later[0];
    $('#lvTitle').textContent = 'Wiederholen';
    $('#help').innerHTML = head + MK.trick;
    $('#stage').innerHTML =
      `<div class="empty" style="padding:12px 0">${ic('repeat')}<p style="margin:0;color:var(--ink)">Gerade ist nichts fällig.</p><p class="note" style="margin:0">${nx ? `Nächste Wiederholung ${relT(nx.due)}.` : 'Aufgaben, die nicht im ersten Versuch klappen, landen hier.'}</p><div class="row" style="margin-top:6px"><a class="btn" href="#/training/mix">${ic('mix')}Smart-Mix starten</a></div></div>`;
    $('#dots').innerHTML = '';
    return;
  }
  startTask(false);
}

export function init(): void {
  setInterval(() => {
    const el = $('#tmr');
    if (el && app.S && !app.S!.solved) el.textContent = fmtDur(performance.now() - app.S!.t0);
  }, 1000);
}
