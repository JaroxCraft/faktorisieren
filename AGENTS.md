# Notes for agents

Learning app "Faktorisieren üben" (Vite + TypeScript strict, no runtime dependencies). Tooling runs on **Bun only**: never use npm, npx or node; use `bun install`, `bun run`, `bunx --bun` (plain `bunx` still starts Node), `bun test`.

## Language

- Everything developer-facing is **English**: code, comments, commit messages, test names, docs, CI.
- Everything learner-facing is **German** (Swiss spelling, no ß): UI texts, feedback messages, patch notes in `src/content/patchnotes.json`.
- Talk to the maintainer in German.

## Rules

- Before calling something done: `bun run check`, `bun run build`, `bun run test:e2e`. Everything must pass.
- Commit messages follow Conventional Commits in English (`feat: …`, `fix: …`, `chore: …`).
- DOM-free logic belongs in `src/core/` and gets unit tests in `tests/unit/`.
- The app must run inside a sandbox (Teams, preview iframes with `sandbox="allow-scripts"`): access `localStorage` only through `src/data/store.ts` (opt-in, try/catch), no downloads, no `alert`/`print` without a fallback, navigate with `go()` instead of relying on `location.hash`. `tests/e2e/sandbox.spec.ts` checks this against the single-file build.
- Chaos mode lives entirely in `src/chaos/` and is reachable only through `startChaos()`/`stop()`. `stop()` must clean up everything (DOM, listeners, timers, audio). CSS in `src/chaos/chaos.css` must be scoped to `html.chaos` or to chaos-owned elements.
- Every user-visible change gets an entry in `src/content/patchnotes.json` and bumps the version in `package.json` (the app reads it from there).
- Learner-facing texts: short, informal "du", explain technical terms.
