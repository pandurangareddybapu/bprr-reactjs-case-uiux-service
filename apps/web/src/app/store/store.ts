import {
  createAppStore,
  PERSIST_VERSION,
  selectPersisted,
  type PersistedState,
  type StatePersistence,
} from '@cm/state';

const KEY = 'cm.web.preferences';

/**
 * Persists *non-sensitive* preferences and workspace state only (theme, locale,
 * saved views, recently viewed case numbers). Never tokens or customer data.
 */
export const webPersistence: StatePersistence = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { v: number; state: PersistedState };
      return parsed.v === PERSIST_VERSION ? parsed.state : null;
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: PERSIST_VERSION, state }));
    } catch {
      /* quota / private mode: preferences are best-effort */
    }
  },
  clear: () => localStorage.removeItem(KEY),
};

export function createWebStore() {
  const store = createAppStore({
    preloaded: webPersistence.load() as PersistedState | null,
    persistence: webPersistence,
  });
  // Writes are debounced; flush synchronously when the page is hidden/unloaded so a
  // change followed immediately by reload or tab close is not lost.
  window.addEventListener('pagehide', () => webPersistence.save(selectPersisted(store.getState())));
  return store;
}
