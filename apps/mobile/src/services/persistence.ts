import { PERSIST_VERSION, type PersistedState, type StatePersistence } from '@cm/state';
import { File, Paths } from 'expo-file-system';

/**
 * Preferences & saved views in the app sandbox (non-sensitive by construction —
 * `selectPersisted` allow-lists fields). Tokens and drafts use SecureStore instead.
 */
const file = () => new File(Paths.document, 'cm-preferences.json');

export const mobilePersistence: StatePersistence = {
  async load() {
    try {
      const f = file();
      if (!f.exists) return null;
      const parsed = JSON.parse(await f.text()) as { v: number; state: PersistedState };
      return parsed.v === PERSIST_VERSION ? parsed.state : null;
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      const f = file();
      if (!f.exists) f.create();
      f.write(JSON.stringify({ v: PERSIST_VERSION, state }));
    } catch {
      /* best effort */
    }
  },
  clear() {
    const f = file();
    if (f.exists) f.delete();
  },
};
