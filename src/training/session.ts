import { renderSide } from '../app/router';
import { app } from '../app/state';
import { DAY } from '../core/constants';
import { $ } from '../core/dom';
import { dayKey } from '../core/format';
import { stats } from '../data/stats';
import { save } from '../data/store';
import { LV, termOf } from './levels';
import { ic } from '../ui/icons';
import { toast } from '../ui/overlays';
import { renderLvNav } from '../views/training';
import type { LogEntry, Result, SessionItem, SessionMode, Task } from '../types';

export function newSess(mode: SessionMode, lv: number): void {
  if (mode === 'stufe') {
    const st = app.store.lv[lv];
    app.store.set.lastLv = lv;
    save();
    app.sess = { mode, lv, items: [0, 1, 2, 3, 4].map((i) => ({ lv, i })), k: st.i, dots: st.dots };
  } else if (mode === 'mix') app.sess = { mode, lv, items: buildMix(), k: 0, dots: [] };
  else {
    const st = stats();
    app.sess = {
      mode: 'wdh',
      lv,
      items: st.due.slice(0, 10).map((r) => ({ lv: r.lv, i: r.i, rid: r.id })),
      k: 0,
      dots: [],
    };
  }
}
/** Smart-Mix: 5 Aufgaben, gewichtet nach unsicheren Stufen. */
export function buildMix(): SessionItem[] {
  const st = stats(),
    items: SessionItem[] = [];
  for (let n = 0; n < 5; n++) {
    const w = st.lv.map((x, j) =>
      x.m == null ? (j <= st.rec ? 0.9 : j === st.rec + 1 ? 0.3 : 0.02) : Math.max(0.12, 1.15 - x.m),
    );
    let r = Math.random() * w.reduce((a, b) => a + b, 0),
      j = 0;
    while (j < w.length - 1 && (r -= w[j]) > 0) j++;
    const m = st.lv[j].m ?? 0;
    items.push({ lv: j, i: Math.min(4, Math.max(0, Math.round(m * 3) + (n > 2 ? 1 : 0))) });
  }
  return items;
}
export function startTask(focus?: boolean): void {
  if (app.sess!.k >= app.sess!.items.length) {
    done();
    return;
  }
  const it = app.sess!.items[app.sess!.k],
    L = LV[it.lv];
  app.S = { lv: it.lv, i: it.i, it, t: L.gen(it.i) as Task, tries: 0, solved: false, t0: performance.now(), errs: [] };
  $('#help').innerHTML = L.help;
  $('#lvTitle').innerHTML =
    `${L.title}${app.sess!.mode !== 'stufe' ? ` <span class="chip">Stufe ${it.lv + 1}</span>` : ''}`;
  $('#stage').innerHTML =
    `<p class="meta">Aufgabe ${app.sess!.k + 1} von ${app.sess!.items.length}</p>${L.view(app.S!.t)}<div class="acts" id="acts"></div><div class="fb" id="fb" role="status" aria-live="polite"></div>`;
  if (L.bind) L.bind(app.S!.t);
  acts();
  dots();
  if (focus && matchMedia('(pointer:fine)').matches) $('#stage input:not([readonly])')?.focus({ preventScroll: true });
}
/** Rückmeldung unter der Aufgabe anzeigen. */
export function fb(html: string, cls: 'ok' | 'no' | 'hint'): void {
  const f = $('#fb');
  if (!f) return;
  f.className = 'fb f-' + cls;
  f.innerHTML = html;
  if (html) {
    void f.offsetWidth;
    f.classList.add('in');
  }
}
/** Knöpfe (Prüfen, Lösung, Weiter) neu zeichnen. */
export function acts(): void {
  const el = $('#acts');
  if (!el || !app.S) return;
  const L = LV[app.S!.lv];
  let h = '';
  const canCheck = L.check && !(L.noCheck && L.noCheck(app.S!.t));
  if (app.S!.solved)
    h = `<button class="btn" data-act="next">${app.sess!.k < app.sess!.items.length - 1 ? 'Nächste Aufgabe' : 'Zur Auswertung'}${ic('arrow')}</button>`;
  else {
    if (canCheck) h += `<button class="btn" data-act="check">Prüfen</button>`;
    if (app.S!.tries >= 2) h += `<button class="btn ghost s" data-act="sol">Lösung zeigen</button>`;
  }
  el.innerHTML = h;
}
/** Fortschrittspunkte neu zeichnen; pop = aktuellen Punkt animieren. */
export function dots(pop?: boolean): void {
  const el = $('#dots');
  if (!el) return;
  const DL: Record<Result, string> = {
    a: 'im ersten Versuch richtig',
    b: 'mit zweitem Versuch oder Tipp',
    c: 'mit Lösung',
  };
  el.innerHTML = app
    .sess!.items.map(
      (_, j) =>
        `<span class="dot ${app.sess!.dots[j] || ''}${j === app.sess!.k && !app.sess!.dots[j] ? ' now' : ''}${pop && j === app.sess!.k ? ' pop' : ''}" title="Aufgabe ${j + 1}${app.sess!.dots[j] ? ': ' + DL[app.sess!.dots[j]!] : ''}"></span>`,
    )
    .join('');
  el.setAttribute(
    'aria-label',
    `Fortschritt: ${app.sess!.dots.filter(Boolean).length} von ${app.sess!.items.length} erledigt`,
  );
  if (app.sess!.mode === 'stufe') renderLvNav();
}
/** Ergebnis einer Prüfung melden. soft = Hinweis, zählt nicht als Fehlversuch. */
export function report(ok: boolean, msg: string, soft?: boolean): void {
  if (ok) {
    finishTask(app.S!.tries === 0 ? 'a' : 'b');
    fb(msg, 'ok');
  } else {
    if (!soft) {
      app.S!.tries++;
      app.S!.errs.push(app.EC || 'sonst');
    }
    app.EC = null;
    fb(
      msg +
        (app.S!.tries >= 2 && !soft ? '<p class="note">Du kannst dir jetzt auch die Lösung anzeigen lassen.</p>' : ''),
      soft ? 'hint' : 'no',
    );
  }
  acts();
  dots(ok);
  if (ok) $('#acts button')?.focus({ preventScroll: true });
}
export function finishTask(r: Result): void {
  app.S!.solved = true;
  app.sess!.dots[app.sess!.k] = r;
  revUpdate(app.S!.it, r);
  logTask({
    lv: app.S!.lv,
    i: app.S!.i,
    r,
    term: termOf(app.S!.lv, app.S!.t),
    ms: performance.now() - app.S!.t0,
    e: app.S!.errs,
  });
}
export function logTask(x: Pick<LogEntry, 'lv' | 'i' | 'r' | 'term' | 'ms'> & { e?: string[] }): void {
  app.store.log.push({
    t: Date.now(),
    lv: x.lv,
    i: x.i,
    r: x.r,
    term: x.term,
    ms: Math.round(x.ms),
    e: [...new Set(x.e || [])],
  });
  if (app.store.log.length > 5000) app.store.log = app.store.log.slice(-5000);
  save();
  checkGoal();
  renderSide();
}
/** Leitner-Wiederholung: falsche Aufgaben kommen nach 10 Min, 1, 3 und 7 Tagen wieder. */
export function revUpdate(it: SessionItem, r: Result): void {
  const now = Date.now();
  if (it.rid) {
    const x = app.store.rev.find((z) => z.id === it.rid);
    if (!x) return;
    if (r === 'a') {
      x.box++;
      if (x.box > 3) app.store.rev = app.store.rev.filter((z) => z !== x);
      else x.due = now + [0, 1, 3, 7][x.box] * DAY;
    } else {
      x.box = 1;
      x.due = now + 6e5;
    }
    return;
  }
  if (r === 'a') return;
  const ex = app.store.rev.find((z) => z.lv === it.lv && z.i === it.i);
  if (ex) {
    ex.box = 1;
    ex.due = now + 6e5;
  } else
    app.store.rev.push({
      id: now.toString(36) + Math.random().toString(36).slice(2, 6),
      lv: it.lv,
      i: it.i,
      box: 1,
      due: now + 6e5,
    });
}
export function checkGoal(): void {
  const st = stats(),
    k = dayKey(Date.now());
  if (st.today.n >= st.goal && app.store.set.goalDay !== k) {
    app.store.set.goalDay = k;
    save();
    toast(`Tagesziel erreicht: ${st.goal} Aufgaben`, { icon: 'flame' });
  }
}
export function advance(): void {
  app.sess!.k++;
  if (app.sess!.mode === 'stufe') {
    app.store.lv[app.sess!.lv].i = app.sess!.k;
    save();
  }
}
export function done(): void {
  const c = (k: Result) => app.sess!.dots.filter((d) => d === k).length,
    n = app.sess!.items.length,
    good = c('a') >= Math.ceil(n * 0.8);
  app.S = null;
  const next =
    app.sess!.mode === 'stufe' && app.sess!.lv < LV.length - 1
      ? `<a class="btn${good ? '' : ' ghost'}" href="#/training/stufe/${app.sess!.lv + 2}">Nächste Stufe${ic('arrow')}</a>`
      : '';
  const again =
    app.sess!.mode === 'stufe'
      ? `<button class="btn${good ? ' ghost' : ''}" data-act="again">Nochmals üben</button>`
      : app.sess!.mode === 'mix'
        ? `<button class="btn" data-act="again">Neuer Mix</button>`
        : `<a class="btn ghost" href="#/uebersicht">Zur Übersicht</a>`;
  $('#lvTitle').textContent =
    app.sess!.mode === 'stufe' ? LV[app.sess!.lv].title : app.sess!.mode === 'mix' ? 'Smart-Mix' : 'Wiederholen';
  $('#stage').innerHTML =
    `<p class="q">${app.sess!.mode === 'stufe' ? 'Stufe geschafft!' : 'Runde geschafft!'}</p><div class="done-sum"><span class="dot a"></span><span><b>${c('a')}</b> von ${n} im ersten Versuch richtig</span><span class="dot b"></span><span><b>${c('b')}</b> mit zweitem Versuch oder Tipp</span><span class="dot c"></span><span><b>${c('c')}</b> mit Lösung</span></div><p>${good ? 'Sehr sicher! Weiter so.' : 'Übe am besten noch einmal. Die Aufgaben sind jedes Mal neu.'}</p><div class="acts">${again}${next}</div>`;
  dots();
}
