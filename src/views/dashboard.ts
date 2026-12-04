import { topbar } from '../app/router';
import { app } from '../app/state';
import { N } from '../core/constants';
import { $, tgt } from '../core/dom';
import { M, dayKey, fDate, fTime, fWd, fmtNum, fmtPct, tipA } from '../core/format';
import { stats } from '../data/stats';
import { ERR, type ErrorCode } from '../training/errors';
import type { Day } from '../data/stats';
import { LV } from '../training/levels';
import { ic, tri3 } from '../ui/icons';

/** Veränderung gegenüber Vorwoche. pp = Prozentpunkte; lowerBetter dreht die Farben (z. B. Zeit). */
export function delta(
  cur: number | null,
  prev: number | null,
  { pp = false, lowerBetter = false, unit = '' }: { pp?: boolean; lowerBetter?: boolean; unit?: string } = {},
): string {
  if (cur == null || prev == null) return `<span class="dl flat">—</span>`;
  const d = pp ? Math.round((cur - prev) * 100) : Math.round(cur - prev);
  if (d === 0) return `<span class="dl flat">± 0${unit}</span>`;
  const good = lowerBetter ? d < 0 : d > 0;
  return `<span class="dl ${good ? 'up' : 'down'}">${tri3(d)}${Math.abs(d)}${unit}</span>`;
}
/** Mini-Balken der letzten 14 Tage */
export function spark(days: Day[], key: 'n' | 'med' = 'n'): string {
  const W = 140,
    H = 30,
    bw = W / 14,
    max = Math.max(1, ...days.map((d) => d[key]));
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${days
    .map((d, j) => {
      const h = Math.max(d[key] ? 3 : 1.5, ((H - 2) * d[key]) / max);
      return `<rect x="${j * bw + 1.5}" y="${H - h}" width="${bw - 3}" height="${h}" rx="1.5" class="${j === 13 ? 'now' : ''}"/>`;
    })
    .join('')}</svg>`;
}
/** Aktivitätsdiagramm (gestapelt nach Ergebnis, Tagesziel gestrichelt) */
export function actChart(days: Day[], goal: number): string {
  const W = 600,
    H = 170,
    pl = 26,
    pb = 24,
    pt = 8,
    ch = H - pt - pb,
    bw = (W - pl) / 14,
    max = Math.max(goal, ...days.map((d) => d.n), 1) * 1.08;
  const y = (v: number) => pt + ch * (1 - v / max);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Gelöste Aufgaben der letzten 14 Tage, Tagesziel ${goal}">`;
  s += `<line x1="${pl}" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/><line x1="${pl}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" class="goal"/><text x="0" y="${y(goal) + 4}">${goal}</text><text x="0" y="${y(0) + 4}">0</text>`;
  days.forEach((d, j) => {
    const x = pl + j * bw + bw * 0.2,
      w = bw * 0.6;
    let yy = y(0);
    for (const k of ['a', 'b', 'c'] as const) {
      if (!d[k]) continue;
      const h = (ch * d[k]) / max;
      yy -= h;
      s += `<rect x="${x}" y="${yy}" width="${w}" height="${h}" class="r${k}"/>`;
    }
    if (j === 13 && d.n < goal)
      s += `<rect x="${x + 0.6}" y="${y(goal)}" width="${w - 1.2}" height="${y(d.n) - y(goal)}" rx="3" class="todo"/>`;
    s += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" class="${j === 13 ? 'td' : ''}">${j === 13 ? 'heute' : fWd.format(d.d).replace('.', '')}</text>`;
    s += `<rect class="hit" x="${pl + j * bw}" y="${pt}" width="${bw}" height="${ch}" tabindex="0" ${tipA(`${fDate.format(d.d)}<br><b>${d.n}</b> gelöst${d.n ? `<br>${d.a} im 1. Versuch · ${d.b} mit Hilfe · ${d.c} mit Lösung` : ''}`)}/>`;
  });
  return s + '</svg>';
}
export let moreOpen = false;
export function viewDash() {
  const st = stats(),
    t = st.today,
    empty = !st.total,
    L = LV[st.rec],
    prog = app.store.lv[st.rec].dots.filter(Boolean).length;
  const hit = t.n >= st.goal;
  /* 1 · Als Nächstes: die eine Hauptaktion */
  const next = `<section class="next" aria-labelledby="hNext">
    <div class="next-t"><span class="note">${empty ? 'Start' : 'Als Nächstes'}</span><h2 id="hNext">Stufe ${st.rec + 1} · ${L.title}</h2>
      <div class="next-p"><span class="track" style="width:120px"><i style="width:${(prog / N) * 100}%"></i></span><span class="note tn">${prog} von ${N}</span></div></div>
    <div class="row"><a class="btn" href="#/training/stufe/${st.rec + 1}">${ic('play')}${prog ? 'Weiter üben' : 'Starten'}</a>
      ${st.due.length ? `<a class="btn quiet" href="#/training/wiederholen">${ic('repeat')}${st.due.length} wiederholen</a>` : `<a class="btn quiet" href="#/training/mix" ${tipA('5 Aufgaben aus den Stufen, die noch unsicher sind')}>${ic('mix')}Smart-Mix</a>`}</div></section>`;
  /* 2 · drei ruhige Kennzahlen */
  const k = (l: string, v: string, sub: string, tip: string, extra = '') =>
    `<div class="kp" tabindex="0" ${tipA(tip)}><span class="kp-l">${l}</span><span class="kp-v">${v}</span><span class="kp-s">${sub}</span>${extra}</div>`;
  const kpis = `<div class="kps">
    ${k('Heute', `${t.n}<small> / ${st.goal}</small>`, hit ? `<span class="dl up">${ic('check')}Ziel erreicht</span>` : `noch ${st.goal - t.n}`, `Gelöste Aufgaben heute. Tagesziel in den Einstellungen änderbar.`, `<span class="track"><i style="width:${Math.min(100, (t.n / st.goal) * 100)}%"></i></span>`)}
    ${k('1. Versuch', fmtPct(st.f1), st.n1 < 5 ? 'letzte 7 Tage' : `${delta(st.f1, st.n0 >= 5 ? st.f0 : null, { pp: true, unit: ' Pp.' })} vs. Vorwoche`, `Anteil der letzten 7 Tage, der im ersten Versuch richtig war (${st.n1} Aufgaben). Ziel: 80 %.`)}
    ${k('Serie', `${st.streak}<small> ${st.streak === 1 ? 'Tag' : 'Tage'}</small>`, st.today.n ? 'heute dabei' : st.streak ? 'heute noch offen' : '—', 'Tage in Folge mit mindestens einer gelösten Aufgabe.')}
  </div>`;
  /* 3 · Stufen: Name, letzte Ergebnisse, Sicherheit */
  const rows = st.lv
    .map((x, j) => {
      const cells = Array.from({ length: 10 }, (_, q) => {
        const e = x.e[q - (10 - x.e.length)];
        return e
          ? `<span class="cell r-${e.r}" ${tipA(`${e.term ? M(e.term) + '<br>' : ''}${{ a: '1. Versuch', b: 'mit Hilfe', c: 'mit Lösung' }[e.r]} · ${Math.round(e.ms / 1000)} s`)}></span>`
          : '<span class="cell"></span>';
      }).join('');
      return `<a class="lvrow${j === st.rec ? ' rec' : ''}" href="#/training/stufe/${j + 1}"><span class="lvn"><span class="tn">${j + 1}</span>${LV[j].name}</span><span class="cells">${cells}</span><span class="mx-p ${x.m == null ? 'na' : x.m < 0.6 ? 'lo' : ''}">${fmtPct(x.m)}</span></a>`;
    })
    .join('');
  const lvl = `<section aria-labelledby="hLv"><div class="ph"><h2 id="hLv">Stufen</h2><span class="legend" style="margin:0"><span><i class="cell r-a"></i>1. Versuch</span><span><i class="cell r-b"></i>mit Hilfe</span><span><i class="cell r-c"></i>Lösung</span></span></div><div class="lvlist">${rows}</div></section>`;
  /* 4 · alles Weitere aufklappbar */
  const maxE = st.errs.length ? st.errs[0][1] : 1;
  const errs = st.errs.length
    ? st.errs
        .slice(0, 4)
        .map(([kk, n]) => {
          const e = ERR[kk as ErrorCode] || ERR.sonst;
          return `<a class="erow" href="#/training/stufe/${e.lv + 1}" ${tipA(e.tip + `<br>Üben: Stufe ${e.lv + 1}`)}><span class="t"><span>${e.l}</span><b class="tn">${n}</b></span><span class="err-bar"><i style="width:${(n / maxE) * 100}%"></i></span></a>`;
        })
        .join('')
    : `<div class="empty">${ic('check')}<span>Keine Fehler in den letzten 30 Tagen.</span></div>`;
  const hist = app.store.log.slice(-6).reverse();
  const histT = hist.length
    ? `<table class="tbl"><tbody>${hist.map((x) => `<tr><td class="note">${dayKey(x.t) === dayKey(Date.now()) ? fTime.format(x.t) : fDate.format(x.t)}</td><td style="white-space:normal">${x.term ? M(x.term) : '—'}</td><td class="r"><span class="res ${x.r}"><i></i>${{ a: '1. Versuch', b: 'mit Hilfe', c: 'Lösung' }[x.r]}</span></td></tr>`).join('')}</tbody></table>`
    : `<div class="empty">${ic('clock')}<span>Noch keine Aufgaben gelöst.</span></div>`;
  const more = `<details class="more" id="moreStats"${moreOpen ? ' open' : ''}><summary>${ic('down')}Mehr Statistik</summary><div class="more-b">
    <section><div class="ph"><h2>Aktivität</h2><span class="note">14 Tage · Median ${st.m1 == null ? '—' : Math.round(st.m1 / 1000) + ' s'} pro Aufgabe</span></div>${actChart(st.days, st.goal)}</section>
    <section><div class="ph"><h2>Häufigste Fehler</h2><span class="note">30 Tage</span></div>${errs}</section>
    <section class="span2"><div class="ph"><h2>Zuletzt</h2><span class="note tn">${fmtNum(st.total)} insgesamt</span></div><div style="overflow-x:auto">${histT}</div></section>
  </div></details>`;
  const pills = st.sample
    ? `<span class="pill"><span class="dotg" style="background:var(--warn)"></span>Beispieldaten<button data-cmd="unsample">entfernen</button></span>`
    : '';
  $('#main').innerHTML =
    topbar('Übersicht', pills) +
    `<div class="dash2">${next}${kpis}${lvl}${empty ? `<p class="note" style="margin:0">Noch leer. <button class="linkbtn" data-cmd="sample">Beispieldaten ansehen</button></p>` : more}${!app.persist && !empty ? `<p class="note" style="margin:0">Dein Fortschritt gilt nur, bis du die Seite schliesst. <a class="linkbtn" href="#/einstellungen">Speichern oder Code sichern</a></p>` : ''}</div>`;
  $('#moreStats')?.addEventListener('toggle', (e) => {
    moreOpen = (tgt(e) as HTMLDetailsElement).open;
  });
}
