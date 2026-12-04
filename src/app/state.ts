import type { CurrentTask, Session, Store, WorksheetState } from '../types';

/** Shared mutable app state (read and written by several modules). */
export const app = {
  /** Progress and settings */
  store: undefined as unknown as Store,
  /** Persist progress in localStorage? (opt-in) */
  persist: false,
  /** Current practice round */
  sess: null as Session | null,
  /** Current task */
  S: null as CurrentTask | null,
  /** Error type of the last check */
  EC: null as string | null,
  /** Current route, e.g. '#/training/stufe/2' (also works without a URL hash, e.g. in Teams) */
  ROUTE: '#/uebersicht',
  curView: '',
  navLock: false,
  /** Worksheet generator state */
  G: null as WorksheetState | null,
};
