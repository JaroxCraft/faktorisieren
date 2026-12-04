import type { WorksheetItem, WorksheetOptions, WorksheetResult, WorksheetType } from '../types';
import { topbar } from '../app/router';
import { app } from '../app/state';
import { Nn, snum } from '../core/algebra';
import { checkProd } from '../core/check';
import { $, $$, $in } from '../core/dom';
import { M, T, esc, tipA } from '../core/format';
import { GDEF, GINS, GK, GT, gItems, gq, readG } from '../core/worksheet';
import { E } from '../training/errors';
import { logTask } from '../training/session';
import { CK, ic } from '../ui/icons';
import { toast } from '../ui/overlays';

/** Text mit Lücken ☐ */
export const gHtml = (s: string): string => T(s).replace(/☐/g, '<span class="box" aria-label="Lücke">☐</span>');
/** Aufgabe zum Drucken */
export function gStatic(it: WorksheetItem, o: WorksheetOptions): string {
  const kl = o.typ === 'mix' ? `<span class="gi-k">${GK[it.k]}</span>` : '';
  const ans =
    o.sol === 'direkt'
      ? `<span class="gi-a">${it.k === 'zerl' || it.k === 'det' || it.k === 'luecke' ? gHtml(it.AT) : T(it.AT)}</span>`
      : '<span class="line"></span>';
  return `<li>${'<div>' + kl}<div class="gi-q"><span class="m">${gHtml(it.QT)}</span>${ans}</div>${it.k === 'zerl' && o.sol !== 'direkt' ? '<div class="gi-q"><span class="line"></span></div>' : ''}</div></li>`;
}
/** Aufgabe mit Eingabefeldern (Online lösen) */
export function gInter(it: WorksheetItem, o: WorksheetOptions): string {
  const id = 'g' + it.n,
    v = it.v,
    kl = o.typ === 'mix' ? `<span class="gi-k">${GK[it.k]}</span>` : '',
    r: Partial<WorksheetResult> = app.G!.res[it.n] || {};
  let inp: string;
  if (it.k === 'fakt' || it.k === 'quad')
    inp = `<input type="text" class="wide" id="${id}" autocomplete="off" spellcheck="false" placeholder="(${v} + …)(${v} + …)" aria-label="Produkt für Aufgabe ${it.n + 1}">`;
  else if (it.k === 'ausm')
    inp = `<span class="m">${T(v)}² +</span><input type="text" class="short" id="${id}b" inputmode="text" autocomplete="off" aria-label="Zahl vor ${v}"><span class="m">${T(v)} +</span><input type="text" class="short" id="${id}c" inputmode="text" autocomplete="off" aria-label="letzte Zahl">`;
  else if (it.k === 'luecke')
    inp = `<span class="note">Lücken:</span><input type="text" class="short" id="${id}1" inputmode="numeric" autocomplete="off" aria-label="erste Lücke"><input type="text" class="short" id="${id}2" inputmode="numeric" autocomplete="off" aria-label="zweite Lücke">`;
  else if (it.k === 'zerl')
    inp = `<input type="text" class="wide" id="${id}" autocomplete="off" spellcheck="false" placeholder="1·${it.c}, 2·…" aria-label="Zerlegungen für Aufgabe ${it.n + 1}">`;
  else
    inp = `<span class="tf" role="radiogroup" aria-label="Stimmt die Faktorisierung?"><label><input type="radio" name="${id}" value="1">Stimmt</label><label><input type="radio" name="${id}" value="0">Stimmt nicht</label></span>`;
  return `<li class="gi ${r.st ? 'g-' + r.st : ''}" data-n="${it.n}"><div>${kl}<div class="gi-q"><span class="m">${gHtml(it.QT)}</span></div><div class="gi-in">${inp}<button class="btn xs" data-cmd="gcheck" data-n="${it.n}">Prüfen</button>${(r.tries ?? 0) >= 2 && r.st !== 'ok' ? `<button class="btn xs quiet" data-cmd="gsol" data-n="${it.n}">Lösung</button>` : ''}</div><div class="gi-fb" aria-live="polite">${r.msg || ''}</div></div></li>`;
}
/** Eine Aufgabe des Online-Blatts prüfen. */
export function gCheck(n: number): void {
  const it = app.G!.items[n],
    id = 'g' + n,
    r = app.G!.res[n] || (app.G!.res[n] = { tries: 0, t0: app.G!.t0, errs: [] });
  if (r.st === 'ok') return;
  const li = $(`li.gi[data-n="${n}"]`);
  let res: { ok?: boolean; soft?: boolean; msg?: string };
  app.EC = null;
  if (it.k === 'fakt' || it.k === 'quad') {
    const x = checkProd($in('#' + id).value, it);
    res = x.ok ? { ok: true } : x.soft ? { soft: true, msg: x.msg } : { msg: x.msg };
  } else if (it.k === 'ausm') {
    const b = snum($in('#' + id + 'b').value),
      c = snum($in('#' + id + 'c').value);
    if (b == null || c == null) res = { soft: true, msg: 'Trage beide Zahlen ein (mit Vorzeichen, z.&nbsp;B. −7).' };
    else if (b === it.b && c === it.c) res = { ok: true };
    else {
      E('ausm');
      res = {
        msg:
          b !== it.b
            ? `Die Zahl vor ${T(it.v)} ist die Summe: ${Nn(it.p)} + ${Nn(it.q)}.`
            : `Die letzte Zahl ist das Produkt: ${Nn(it.p)} · ${Nn(it.q)}.`,
      };
    }
  } else if (it.k === 'luecke') {
    const a = snum($in('#' + id + '1').value),
      b = snum($in('#' + id + '2').value);
    const want = it.lt === 1 ? [it.q, it.c] : [it.b, it.q];
    if (a == null || b == null) res = { soft: true, msg: 'Fülle beide Lücken aus.' };
    else if (a === want[0] && b === want[1]) res = { ok: true };
    else {
      E('luecke');
      res = { msg: 'Mittlere Zahl = Summe, letzte Zahl = Produkt der Zahlen in den Klammern.' };
    }
  } else if (it.k === 'zerl') {
    const s = $in('#' + id).value.replace(/[−–]/g, '-');
    const got = new Set(
      [...s.matchAll(/(\d+)\s*[·*x×⋅.]\s*(\d+)/g)].map((m) => {
        const a = +m[1],
          b = +m[2];
        return a * b === it.c ? Math.min(a, b) + '·' + Math.max(a, b) : 'bad';
      }),
    );
    if (!got.size) res = { soft: true, msg: 'Schreibe die Zerlegungen so: 1·12, 2·6, …' };
    else if (got.has('bad')) {
      E('zerlegung');
      res = { msg: `Mindestens eine Zerlegung ergibt nicht ${it.c}.` };
    } else if (got.size < it.all!.length) {
      E('unvollst');
      res = { msg: `Es fehlen noch ${it.all!.length - got.size}. Systematisch bei 1 beginnen.` };
    } else res = { ok: true };
  } else {
    const sel = li.querySelector<HTMLInputElement>('input:checked');
    if (!sel) res = { soft: true, msg: 'Wähle «Stimmt» oder «Stimmt nicht».' };
    else if ((sel.value === '1') === it.ok) res = { ok: true };
    else {
      E('detektiv');
      res = { msg: 'Mach die Probe: ausmultiplizieren und vergleichen.' };
    }
  }
  if (res.ok) {
    r.st = 'ok';
    r.msg = `${CK} Richtig: ${it.k === 'zerl' || it.k === 'det' || it.k === 'luecke' ? gHtml(it.AT) : M(it.AT)}`;
    logTask({
      lv: 'g',
      i: 0,
      r: r.tries ? 'b' : 'a',
      term: it.QT.replace(/ =$/, ''),
      ms: performance.now() - r.t0,
      e: r.errs,
    });
  } else if (res.soft) {
    r.msg = res.msg ?? '';
  } else {
    r.tries++;
    r.st = 'no';
    r.errs.push(app.EC || 'sonst');
    r.msg = res.msg ?? '';
  }
  app.EC = null;
  const vals = $$<HTMLInputElement>('input', li).map((i) => (i.type === 'radio' ? i.checked : i.value));
  li.outerHTML = gInter(it, app.G!.o);
  const li2 = $(`li.gi[data-n="${n}"]`);
  $$<HTMLInputElement>('input', li2).forEach((i, j) => {
    if (i.type === 'radio') i.checked = vals[j] === true;
    else i.value = String(vals[j]);
  });
  if (r.st === 'ok') $$<HTMLInputElement>('input', li2).forEach((i) => (i.disabled = true));
  else li2.querySelector('input')?.focus({ preventScroll: true });
  gScore();
}
export function gSol(n: number): void {
  const it = app.G!.items[n],
    r = app.G!.res[n];
  r.st = 'ok';
  r.msg = `Lösung: ${it.k === 'zerl' || it.k === 'det' || it.k === 'luecke' ? gHtml(it.AT) : M(it.AT)}`;
  logTask({ lv: 'g', i: 0, r: 'c', term: it.QT.replace(/ =$/, ''), ms: performance.now() - r.t0, e: r.errs });
  const li = $(`li.gi[data-n="${n}"]`);
  li.outerHTML = gInter(it, app.G!.o);
  $$<HTMLInputElement>(`li.gi[data-n="${n}"] input`).forEach((i) => (i.disabled = true));
  gScore();
}
export function gScore(): void {
  const el = $('#gscore');
  if (!el) return;
  const ok = Object.values(app.G!.res).filter((r) => r.st === 'ok').length;
  el.innerHTML = `<span class="dotg"></span><b>${ok}</b> / ${app.G!.items.length} gelöst`;
}
/** ganzes Blatt (Kopf, Aufgaben, Lösungen) */
export function gSheet(o: WorksheetOptions, items: WorksheetItem[], inter: boolean): string {
  const ins = o.typ !== 'mix' ? `<p class="instr">${GINS[o.typ]}</p>` : '';
  const body = `<ol class="items c${o.cols}">${items.map((it) => (inter ? gInter(it, o) : gStatic(it, o))).join('')}</ol>`;
  const sols =
    o.sol === 'anhang' && !inter
      ? `<section class="sols"><h3>Lösungen · Blatt ${o.seed}</h3><ol class="items c3">${items.map((it) => `<li><span class="gi-a">${it.k === 'zerl' || it.k === 'det' || it.k === 'luecke' ? gHtml(it.AT) : T(it.AT)}</span></li>`).join('')}</ol></section>`
      : '';
  return `<header><h2>${esc(o.title)}</h2><div class="sheet-meta"><span>Name<span class="ln"></span></span><span>Datum<span class="ln" style="width:100px"></span></span><span class="code">Blatt ${o.seed} · ${items.length} Aufgaben</span></div></header>${ins}${body}${sols}`;
}
export function renderSheet(): void {
  app.G!.items = gItems(app.G!.o);
  $('#sheetScreen').innerHTML = gSheet(app.G!.o, app.G!.items, app.G!.inter);
  $('#sheetPrint').innerHTML = gSheet(app.G!.o, app.G!.items, false);
  $('#ginter').setAttribute('aria-pressed', String(app.G!.inter));
  $('#gscore').hidden = !app.G!.inter;
  gScore();
  app.ROUTE = '#/generator?' + gq(app.G!.o);
  try {
    history.replaceState(null, '', app.ROUTE);
  } catch (e) {}
}
export function viewGen(q: URLSearchParams): void {
  const o = readG(q);
  app.G = { o, items: [], inter: false, res: {}, t0: performance.now() };
  const radios = (name: 'max' | 'cols', vals: number[], lab = (x: number): string | number => x) =>
    `<div class="seg" role="radiogroup">${vals.map((v) => `<label><input class="sr" type="radio" name="${name}" value="${v}"${String(o[name]) === String(v) ? ' checked' : ''}>${lab(v)}</label>`).join('')}</div>`;
  $('#main').innerHTML =
    topbar('Arbeitsblatt') +
    `<div class="gen">
   <form class="panel gen-ctl" id="gform" aria-label="Einstellungen für das Arbeitsblatt" onsubmit="return false">
    <label class="fld"><span>Aufgabentyp</span><select name="typ">${Object.entries(GT)
      .map(([k, l]) => `<option value="${k}"${o.typ === k ? ' selected' : ''}>${l}</option>`)
      .join('')}</select></label>
    <label class="fld"><span class="rangev">Anzahl <output id="nOut">${o.n}</output></span><input type="range" name="n" min="4" max="40" step="1" value="${o.n}"></label>
    <fieldset class="fld"><legend>Zahlen bis</legend>${radios('max', [5, 9, 12, 20])}</fieldset>
    <label class="fld"><span>Lösungen</span><select name="sol"><option value="anhang"${o.sol === 'anhang' ? ' selected' : ''}>Auf eigener Seite</option><option value="direkt"${o.sol === 'direkt' ? ' selected' : ''}>Direkt eingetragen</option><option value="keine"${o.sol === 'keine' ? ' selected' : ''}>Keine</option></select></label>
    <details class="more adv"><summary>${ic('down')}Weitere Optionen</summary><div class="adv-b">
    <fieldset class="fld"><legend>Spalten</legend>${radios('cols', [1, 2, 3])}</fieldset>
    <div class="fld"><label class="chk"><input type="checkbox" name="neg"${o.neg ? ' checked' : ''}>Mit Minus (Ausblick)</label><label class="chk"><input type="checkbox" name="vars"${o.vars ? ' checked' : ''}>Verschiedene Variablen</label><label class="chk"><input type="checkbox" name="sq"${o.sq ? ' checked' : ''}>Quadrate einstreuen</label></div>
    <label class="fld"><span>Titel</span><input type="text" name="title" value="${esc(o.title)}" maxlength="80" autocomplete="off"></label>
    <div class="fld"><span>Blatt-Nummer</span><div class="seedrow"><input type="number" name="seed" value="${o.seed}" min="1" max="999999" aria-label="Blatt-Nummer" ${tipA('Gleiche Nummer + gleiche Einstellungen = gleiches Blatt. So lässt sich ein Blatt jederzeit wieder erzeugen.')}><button type="button" class="btn s quiet" data-cmd="gdice" aria-label="Neues Blatt würfeln">${ic('dice')}</button></div></div>
    </div></details>
   </form>
   <div>
    <div class="sheet-tools"><button class="btn s" data-cmd="gprint">${ic('printer')}Drucken</button><button class="btn s quiet" id="ginter" data-cmd="ginter" aria-pressed="false">${ic('play')}Online lösen</button>${realURL ? `<button class="btn s quiet icon" data-cmd="glink" aria-label="Link kopieren" ${tipA('Link kopieren')}>${ic('link')}</button>` : ''}<button class="btn s quiet icon" data-cmd="gtext" aria-label="Als Text kopieren" ${tipA('Als Text kopieren')}>${ic('copy')}</button><span class="pill" id="gscore" hidden></span></div>
    <article class="sheet screen-sheet" id="sheetScreen"></article>
    <article class="sheet print-only" id="sheetPrint" aria-hidden="true"></article>
   </div></div>`;
  $('#gform').addEventListener('input', (e) => {
    const f = e.currentTarget as HTMLFormElement,
      fd = new FormData(f),
      g = (k: string) => String(fd.get(k) ?? '');
    const n: WorksheetOptions = {
      typ: g('typ') as WorksheetType,
      n: +g('n'),
      max: +g('max'),
      cols: +g('cols'),
      sol: g('sol') as WorksheetOptions['sol'],
      neg: fd.get('neg') ? 1 : 0,
      vars: fd.get('vars') ? 1 : 0,
      sq: fd.get('sq') ? 1 : 0,
      title: g('title') || GDEF.title,
      seed: Math.max(1, parseInt(g('seed')) || 1),
    };
    $('#nOut').textContent = String(n.n);
    const regen = (['typ', 'n', 'max', 'neg', 'vars', 'sq', 'seed'] as const).some((k) => n[k] !== app.G!.o[k]);
    app.G!.o = n;
    if (regen) {
      app.G!.res = {};
      app.G!.t0 = performance.now();
    }
    renderSheet();
  });
  renderSheet();
}
/** In die Zwischenablage kopieren; wenn blockiert (Teams), Dialog mit markiertem Text zeigen. */
export function copyText(s: string, ok: string): void {
  const manual = () => {
    $in('#copyT').value = s;
    $<HTMLDialogElement>('#copyD').showModal();
    $('#copyT').focus();
    $in('#copyT').select();
  };
  const legacy = () => {
    const ta = document.createElement('textarea');
    ta.value = s;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta);
    ta.select();
    let done = false;
    try {
      done = document.execCommand('copy');
    } catch (e) {}
    ta.remove();
    if (done) toast(ok, { icon: 'check' });
    else manual();
  };
  try {
    if (navigator.clipboard && window.isSecureContext)
      navigator.clipboard.writeText(s).then(() => toast(ok, { icon: 'check' }), legacy);
    else legacy();
  } catch (e) {
    legacy();
  }
}
export const realURL = /^(https?|file):/.test(location.href);
