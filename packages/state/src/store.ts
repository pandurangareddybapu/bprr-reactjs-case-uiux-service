import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import { initialPreferences, preferencesSlice, type PreferencesState } from './slices/preferences';
import { sessionSlice } from './slices/session';
import { initialWorkspace, workspaceSlice, type WorkspaceState } from './slices/workspace';

export const rootReducer = combineReducers({
  preferences: preferencesSlice.reducer,
  workspace: workspaceSlice.reducer,
  session: sessionSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/** What may be persisted on the device: preferences and non-sensitive workspace state only. */
export interface PersistedState {
  preferences?: Partial<PreferencesState>;
  workspace?: Partial<WorkspaceState>;
}

/** Platform persistence adapter (localStorage on web, app-sandbox file on mobile). */
export interface StatePersistence {
  load(): Promise<PersistedState | null> | PersistedState | null;
  save(state: PersistedState): Promise<void> | void;
  clear?(): Promise<void> | void;
}

export const PERSIST_VERSION = 1;

/** Picks only the allow-listed fields so nothing sensitive is ever written to disk. */
export function selectPersisted(state: RootState): PersistedState {
  const { colorMode, locale, tableDensity, sidebarCollapsed, biometricLock } = state.preferences;
  const { recentCases, savedViews, selectedTeamId, hiddenCaseColumns } = state.workspace;
  return {
    preferences: { colorMode, locale, tableDensity, sidebarCollapsed, biometricLock },
    workspace: { recentCases, savedViews, selectedTeamId, hiddenCaseColumns },
  };
}

export function createAppStore(
  options: { preloaded?: PersistedState | null; persistence?: StatePersistence } = {},
) {
  const listener = createListenerMiddleware();
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      preferences: { ...initialPreferences, ...options.preloaded?.preferences },
      workspace: { ...initialWorkspace, ...options.preloaded?.workspace },
    },
    middleware: (getDefault) => getDefault().prepend(listener.middleware),
  });

  if (options.persistence) {
    const persistence = options.persistence;
    const persistable = isAnyOf(
      ...Object.values(preferencesSlice.actions),
      ...Object.values(workspaceSlice.actions),
    );
    listener.startListening({
      matcher: persistable,
      effect: async (_action, api) => {
        api.cancelActiveListeners();
        await api.delay(250); // debounce bursts of changes
        await persistence.save(selectPersisted(api.getState() as RootState));
      },
    });
  }
  return store;
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
