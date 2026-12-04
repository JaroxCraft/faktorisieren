/** Platzhalter: wird durch die portierte Chaos-Ebene ersetzt. */
export function startChaos(): { stop(): void } {
  document.documentElement.classList.add('chaos');
  return { stop: () => document.documentElement.classList.remove('chaos') };
}
