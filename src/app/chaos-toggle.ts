import { $, $$ } from '../core/dom';
import { save } from '../data/store';
import { toast } from '../ui/overlays';
import { app } from './state';

/** Running chaos instance (the chaos code is only loaded when switched on). */
let handle: { stop(): void } | null = null;
let loading: Promise<void> | null = null;

export const chaosOn = (): boolean => app.store.set.chaos;

/** Switch chaos mode on or off. The choice is kept in the progress store (persisted only after opt-in). */
export async function setChaos(on: boolean, { quiet = false } = {}): Promise<void> {
  app.store.set.chaos = on;
  save();
  syncChaosUi();
  if (on && !handle) {
    loading ??= import('../chaos').then((m) => {
      if (app.store.set.chaos && !handle) handle = m.startChaos();
    });
    await loading;
    loading = null;
  } else if (!on && handle) {
    handle.stop();
    handle = null;
    if (!quiet) toast('Chaos-Modus aus. Ruhe. 😌', { icon: 'check' });
  }
}

export const toggleChaos = (): Promise<void> => setChaos(!chaosOn());

/** Bring all toggles (sidebar, settings) up to date. */
export function syncChaosUi(): void {
  for (const b of $$('[data-cmd=chaos]')) b.setAttribute('aria-pressed', String(chaosOn()));
  const c = $<HTMLInputElement>('#chaosC');
  if (c) c.checked = chaosOn();
}

/** Initial state: ?chaos=1 / ?chaos=0 in the URL wins over the stored choice. */
export function initChaos(): void {
  let q: string | null = null;
  try {
    q = new URLSearchParams(location.search).get('chaos');
  } catch {}
  if (q === '1' || q === '0') app.store.set.chaos = q === '1';
  const sideBtn = $('#chaosSide');
  if (sideBtn) sideBtn.hidden = false;
  if (app.store.set.chaos) void setChaos(true, { quiet: true });
  else syncChaosUi();
}
