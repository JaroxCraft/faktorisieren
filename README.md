# Faktorisieren üben

Lern-App zum Faktorisieren quadratischer Terme (x² + bx + c = (x + p)(x + q)) für die Oberstufe, Thema 3b.

**Live:** https://jaroxcraft.github.io/faktorisieren/
**Einzeldatei** (für Teams, E-Mail, offline): https://jaroxcraft.github.io/faktorisieren/faktorisieren.html

## Was drin ist

- **Training** in 7 Stufen: Rechteck rückwärts, Zerlegen, Produkt-Summen-Trick, Quadrat erkennen, Fehlerdetektiv, Faktorisieren, Profi. Dazu Smart-Mix (nach deinen Schwächen) und Wiederholen (Leitner: 10 Min, 1, 3, 7 Tage).
- **Übersicht**: Als Nächstes, Tagesziel, Quote im ersten Versuch, Serie, Ergebnisse pro Stufe, häufigste Fehler, Aktivität.
- **Arbeitsblatt-Generator**: 7 Aufgabentypen, auch mit Minus. Gleiche Blatt-Nummer + gleiche Einstellungen = gleiches Blatt. A4-Druck mit Lösungsseite, Online lösen, Link teilen.
- **Wissen**: Rechteck-Labor, Zerlegungs-Rechner, Quadratzahlen, Merkkästen.
- **Chaos-Modus** (optional): Regenbogen, Maskottchen Rechti, Popups, Geräusche, Brainrot-TV. Ein/aus in der Seitenleiste, in den Einstellungen, über die Befehlssuche (<kbd>Ctrl</kbd> <kbd>K</kbd>) oder mit `?chaos=1` in der Adresse.

Fortschritt bleibt im Browser und wird nur gespeichert, wenn man es in den Einstellungen einschaltet. Mit dem Fortschritt-Code lässt er sich auf ein anderes Gerät mitnehmen. Es gibt keinen Server und kein Tracking.

## Entwickeln

```bash
npm ci
npm run dev          # Entwicklungsserver
npm run check        # Typen, Lint, Format, Unit-Tests
npm run build        # dist/ (Pages) + dist/faktorisieren.html (Einzeldatei)
npm run test:e2e     # Playwright gegen den Build (vorher npm run build)
```

Einmalig für die E2E-Tests: `npx playwright install chromium`.

## Aufbau

```
src/
  core/       Rechenlogik ohne DOM: Termschreibweise, Prüfen, Zufall, Arbeitsblatt-Generator (Unit-Tests)
  training/   Stufen, Übungsrunden, Fehlerarten
  data/       Speicher (opt-in, sandbox-sicher), Statistik
  views/      Übersicht, Training, Arbeitsblatt, Wissen, Einstellungen
  ui/         Rechteck-SVG, Icons, Tooltip/Toast/Befehlssuche
  app/        Router, Aktionen, gemeinsamer Zustand, Chaos-Schalter
  content/    Merkkästen, Patchnotes
  chaos/      Chaos-Modus (wird erst beim Einschalten geladen)
tests/
  unit/       Vitest
  e2e/        Playwright (Desktop, Handy, Sandbox-iframe wie in Teams)
```

## Veröffentlichen

Jeder Push auf `main` läuft durch `.github/workflows/deploy.yml`: Prüfen, Bauen, E2E-Tests, dann Deploy auf GitHub Pages. Pull Requests werden nur geprüft.

## Neuigkeiten

Das Änderungsprotokoll steht in `src/content/patchnotes.ts` und ist in der App unter Einstellungen → Neuigkeiten sichtbar.
