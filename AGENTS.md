# Hinweise für Agents

Lern-App «Faktorisieren üben» (Vite + TypeScript strict, keine Laufzeit-Abhängigkeiten). Kommunikation auf Deutsch (Schweizer Schreibweise, kein ß).

## Regeln

- Vor «fertig»: `npm run check`, `npm run build`, `npm run test:e2e`. Alles muss grün sein.
- Rechenlogik gehört nach `src/core/` (ohne DOM) und bekommt Unit-Tests in `tests/unit/`.
- Die App muss in einer Sandbox laufen (Teams, Vorschau-iframes mit `sandbox="allow-scripts"`): `localStorage` nur über `src/data/store.ts` (opt-in, try/catch), keine Downloads, kein `alert`/`print` ohne Ersatzweg, Navigation über `go()` statt nur `location.hash`. Der Test `tests/e2e/sandbox.spec.ts` prüft das an der Einzeldatei.
- Chaos-Modus: alles in `src/chaos/`, nur über `startChaos()`/`stop()` erreichbar. `stop()` muss alles aufräumen (DOM, Listener, Timer, Audio). CSS in `src/chaos/chaos.css` nur unter `html.chaos` oder für Chaos-eigene Elemente.
- Jede sichtbare Änderung bekommt einen Eintrag in `src/content/patchnotes.ts` und erhöht `VERSION` (gleich wie `package.json`).
- Texte für Lernende: kurz, du-Form, keine Fachbegriffe ohne Erklärung.
