import type { LogEntry, Store } from '../types';
import { app } from '../app/state';
import { LS } from '../core/env';
import { LV } from '../training/levels';
import { toast } from '../ui/overlays';

export const KEY = 'faktorisieren.v3';
/** Leerer Fortschritt */
export const blank = (): Store => ({
  v: 3,
  log: [],
  lv: LV.map(() => ({ i: 0, dots: [] })),
  rev: [],
  set: { theme: 'system', goal: 10, goalDay: '', lastLv: 0, chaos: false },
});
/** Repariert/ergänzt einen geladenen Stand (ältere Versionen, fehlende Felder). */
export function fix(s: Store): Store {
  const b = blank();
  s.log = Array.isArray(s.log) ? s.log.filter((x: LogEntry) => x && typeof x.t === 'number') : [];
  s.rev = Array.isArray(s.rev) ? s.rev : [];
  s.set = { ...b.set, ...(s.set || {}) };
  s.lv = LV.map((_, j) => (s.lv && s.lv[j] && Array.isArray(s.lv[j].dots) ? s.lv[j] : { i: 0, dots: [] }));
  s.v = 3;
  return s;
}
export function load() {
  if (!app.persist) return blank();
  try {
    const s = JSON.parse(LS?.getItem(KEY) ?? 'null');
    if (s && s.v === 3) return fix(s);
  } catch (e) {}
  return blank();
}
export let saveOk = true;
export function save() {
  if (!app.persist || !LS) return;
  try {
    LS.setItem(KEY, JSON.stringify(app.store));
    saveOk = true;
  } catch (e) {
    saveOk = false;
  }
}
/** Speichern im Browser ein-/ausschalten (opt-in). Gibt false zurück, wenn es hier nicht geht (Sandbox). */
export function setPersist(on: boolean): boolean {
  if (on && !LS) {
    toast('Speichern ist hier nicht möglich. Nutze den Fortschritt-Code.', { icon: 'alert', ms: 6000 });
    return false;
  }
  app.persist = on;
  if (on) {
    save();
    toast(saveOk ? 'Fortschritt wird jetzt in diesem Browser gespeichert' : 'Speichern fehlgeschlagen', {
      icon: saveOk ? 'check' : 'alert',
    });
  } else {
    try {
      LS?.removeItem(KEY);
    } catch (e) {}
    toast('Gespeicherte Daten entfernt. Fortschritt gilt nur noch bis zum Schliessen.', { icon: 'trash', ms: 5000 });
  }
  return true;
}
export const CODE_PRE = 'FAKT3:';
export const toCode = () => CODE_PRE + btoa(unescape(encodeURIComponent(JSON.stringify(app.store))));
/** Fortschritt-Code (FAKT3:…) lesen. Wirft bei ungültigem Code. */
export function fromCode(c: string): Store {
  c = String(c).trim().replace(/\s+/g, '');
  if (c.startsWith(CODE_PRE)) c = c.slice(CODE_PRE.length);
  const s = JSON.parse(decodeURIComponent(escape(atob(c))));
  if (!s || s.v !== 3 || !Array.isArray(s.log)) throw new Error('format');
  return fix(s);
}

export function init(): void {
  app.persist = false;
  try {
    app.persist = !!(LS && LS.getItem(KEY));
  } catch (e) {}
  app.store = load();
}
