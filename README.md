# Faktorisieren üben

A learning app for factorising quadratic trinomials (x² + bx + c = (x + p)(x + q)), built for Swiss lower-secondary maths (topic 3b). The user interface is in German.

**Live:** https://jaroxcraft.github.io/faktorisieren/
**Chaos mode:** https://jaroxcraft.github.io/faktorisieren/?chaos=1
**Single file** (for Teams, e-mail, offline): https://jaroxcraft.github.io/faktorisieren/faktorisieren.html

## Features

- **Training** in 7 levels: rectangle in reverse, factor pairs, product-sum trick, spotting squares, error detective, factorising, pro level. Plus a smart mix weighted towards weak levels and Leitner-style review (10 min, 1, 3, 7 days).
- **Overview**: next step, daily goal, first-try rate, streak, results per level, most common mistakes, activity.
- **Worksheet generator**: 7 task types, optionally with negatives. Same sheet number + same settings = same sheet. A4 printing with a solutions page, solving online, shareable links.
- **Knowledge**: interactive rectangle lab, factor-pair calculator, square numbers, key-fact boxes.
- **Chaos mode** (optional): rainbows, the mascot Rechti, popups, synthesized sounds, "Brainrot TV". Toggle it in the sidebar, in the settings, via the command palette (<kbd>Ctrl</kbd> <kbd>K</kbd>) or with `?chaos=1` in the URL.

Progress stays in the browser and is only persisted after the user opts in (settings). A progress code moves it to another device. No server, no tracking.

## Development

Requires [Bun](https://bun.sh) (no Node.js or npm needed).

```bash
bun install
bun run dev          # dev server
bun run check        # types, lint, formatting, unit tests (bun test)
bun run build        # dist/ (Pages) + dist/faktorisieren.html (single file)
bun run test:e2e     # Playwright against the build (run bun run build first)
```

One-time setup for E2E tests: `bunx --bun playwright install chromium`.

`bunfig.toml` sets `run.bun = true`, so tools like Vite, tsc, ESLint, Prettier and Playwright run on Bun even though their scripts declare Node. When calling a tool directly, use `bunx --bun <tool>`; plain `bunx` would still start Node.

## Structure

```
src/
  core/       DOM-free logic: term notation, checking, randomness, worksheet generator (unit-tested)
  training/   levels, practice rounds, error types
  data/       storage (opt-in, sandbox-safe), statistics
  views/      overview, training, worksheet, knowledge, settings
  ui/         rectangle SVG, icons, tooltip/toast/command palette
  app/        router, actions, shared state, chaos toggle
  content/    key-fact boxes, patch notes (German, user-facing)
  chaos/      chaos mode (lazy-loaded when switched on)
tests/
  unit/       bun test
  e2e/        Playwright (desktop, mobile, sandboxed iframe like Teams)
```

## Deployment

Two workflows:

- `.github/workflows/check.yml` runs on every push and pull request: types, lint, formatting, unit tests, build and E2E tests.
- `.github/workflows/deploy.yml` builds and deploys to GitHub Pages only after a successful check run on `main` (or manually via _Run workflow_).

## Changelog

The changelog lives in `src/content/patchnotes.json` (German, shown in the app under Einstellungen → Neuigkeiten).
