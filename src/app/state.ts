import type { CurrentTask, Session, Store, WorksheetState } from '../types';

/** Gemeinsamer, veränderlicher Zustand der App (wird von mehreren Modulen gelesen und geschrieben). */
export const app = {
  /** Fortschritt und Einstellungen */
  store: undefined as unknown as Store,
  /** Fortschritt in localStorage speichern? (opt-in) */
  persist: false,
  /** laufende Übungsrunde */
  sess: null as Session | null,
  /** aktuelle Aufgabe */
  S: null as CurrentTask | null,
  /** Fehlerart der letzten Prüfung */
  EC: null as string | null,
  /** aktuelle Route, z. B. '#/training/stufe/2' (funktioniert auch ohne URL-Hash, z. B. in Teams) */
  ROUTE: '#/uebersicht',
  curView: '',
  navLock: false,
  /** Zustand des Arbeitsblatt-Generators */
  G: null as WorksheetState | null,
};
