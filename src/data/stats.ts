import type { LogEntry, Result } from '../types';
import { app } from '../app/state';
import { DAY } from '../core/constants';
import { dayKey } from '../core/format';
import { LV } from '../training/levels';

/** Punkte pro Ergebnis für die «Sicherheit» einer Stufe */
export const SC: Record<Result, number> = { a: 1, b: 0.5, c: 0 };

export interface Day {
  d: Date;
  k: string;
  n: number;
  a: number;
  b: number;
  c: number;
  ms?: number[];
  med: number;
}
export interface LevelStat {
  e: LogEntry[];
  m: number | null;
  n: number;
}

/** Alle Kennzahlen für Übersicht, Navigation und Smart-Mix. */
export function stats() {
  const L = app.store.log,
    now = Date.now(),
    goal = app.store.set.goal;
  const d0 = new Date();
  d0.setHours(0, 0, 0, 0);
  const days: Day[] = [];
  for (let j = 13; j >= 0; j--) {
    const d = new Date(d0);
    d.setDate(d.getDate() - j);
    days.push({ d, k: dayKey(d), n: 0, a: 0, b: 0, c: 0, med: 0 });
  }
  const idx = Object.fromEntries(days.map((d, j) => [d.k, j]));
  for (const x of L) {
    const j = idx[dayKey(x.t)];
    if (j != null) {
      days[j].n++;
      days[j][x.r]++;
      if (x.r !== 'c' && x.ms > 0) (days[j].ms || (days[j].ms = [])).push(x.ms);
    }
  }
  for (const d of days) {
    const v = (d.ms || []).sort((a, b) => a - b);
    d.med = v.length ? v[Math.floor(v.length / 2)] / 1000 : 0;
  }
  const today = days[13];
  const w1 = L.filter((x) => x.t > now - 7 * DAY),
    w0 = L.filter((x) => x.t <= now - 7 * DAY && x.t > now - 14 * DAY);
  const first = (a: LogEntry[]) => (a.length ? a.filter((x) => x.r === 'a').length / a.length : null);
  const med = (a: LogEntry[]) => {
    const v = a
      .filter((x) => x.r !== 'c' && x.ms > 0)
      .map((x) => x.ms)
      .sort((p, q) => p - q);
    return v.length ? v[Math.floor(v.length / 2)] : null;
  };
  const set = new Set(L.map((x) => dayKey(x.t)));
  let streak = 0;
  const d = new Date(d0);
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (set.has(dayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  const lv: LevelStat[] = LV.map((_, j) => {
    const e = L.filter((x) => x.lv === j).slice(-10);
    return {
      e,
      m: e.length ? e.reduce((s, x) => s + SC[x.r], 0) / e.length : null,
      n: L.filter((x) => x.lv === j).length,
    };
  });
  let rec = lv.findIndex((x, j) => j < 6 && (x.m == null || x.m < 0.8 || x.e.length < 3));
  if (rec < 0) rec = 6;
  const ec: Record<string, number> = {};
  for (const x of L.filter((x) => x.t > now - 30 * DAY)) for (const c of x.e || []) ec[c] = (ec[c] || 0) + 1;
  const errs = Object.entries(ec).sort((a, b) => b[1] - a[1]);
  const due = app.store.rev.filter((r) => r.due <= now).sort((a, b) => a.due - b.due),
    later = app.store.rev.filter((r) => r.due > now).sort((a, b) => a.due - b.due);
  return {
    days,
    today,
    goal,
    f1: first(w1),
    f0: first(w0),
    n1: w1.length,
    n0: w0.length,
    m1: med(w1),
    m0: med(w0),
    streak,
    lv,
    rec,
    errs,
    due,
    later,
    total: L.length,
    sample: L.some((x) => x.s),
  };
}
