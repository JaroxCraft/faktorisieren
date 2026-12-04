import { app } from '../app/state';

/** Merkt sich die Fehlerart der aktuellen Prüfung (für das Fehlerbild in der Übersicht). */
export const E = (c: ErrorCode): void => {
  app.EC = c;
};
export interface ErrorInfo {
  l: string;
  lv: number;
  tip: string;
}
export const ERR = {
  direkt: {
    l: 'Zahlen abgeschrieben',
    lv: 2,
    tip: 'Die Zahlen aus dem Term wurden direkt in die Klammern geschrieben.',
  },
  summe: {
    l: 'Summe passt nicht',
    lv: 1,
    tip: 'Das Produkt stimmte, aber die Summe nicht: falsche Zerlegung gewählt.',
  },
  produkt: { l: 'Produkt passt nicht', lv: 2, tip: 'Die Summe stimmte, aber das Produkt nicht.' },
  beide: { l: 'Beides falsch', lv: 2, tip: 'Weder Produkt noch Summe stimmten.' },
  plus: {
    l: 'Plus statt Mal',
    lv: 4,
    tip: 'Zwischen den Klammern stand + statt ·. Faktorisieren heisst: ein Produkt schreiben.',
  },
  quadrat: { l: 'Quadrat verkannt', lv: 3, tip: 'Ein Quadrat wurde nicht erkannt oder falsch aufgelöst.' },
  zerlegung: { l: 'Zerlegung falsch', lv: 1, tip: 'Zwei Faktoren ergaben mal gerechnet nicht die Zahl.' },
  unvollst: { l: 'Zerlegungen fehlen', lv: 1, tip: 'Nicht alle Zerlegungen gefunden. Systematisch bei 1 beginnen.' },
  detektiv: {
    l: 'Fehler übersehen',
    lv: 4,
    tip: 'Eine falsche (oder richtige) Faktorisierung wurde falsch beurteilt.',
  },
  luecke: { l: 'Lücke falsch', lv: 6, tip: 'Bei Lückentermen Summe und Produkt verwechselt.' },
  ausm: { l: 'Ausmultiplizieren', lv: 0, tip: 'Beim Ausmultiplizieren stimmte die mittlere oder letzte Zahl nicht.' },
  sonst: { l: 'Anderes', lv: 5, tip: 'Sonstige Fehler.' },
} satisfies Record<string, ErrorInfo>;
export type ErrorCode = keyof typeof ERR;
