import { describe, expect, it, vi } from 'vitest';
import {
  createAppStore,
  MAX_RECENT_CASES,
  preferencesActions,
  resolveColorMode,
  selectPersisted,
  sessionActions,
  workspaceActions,
  type PersistedState,
} from '../src';

describe('store', () => {
  it('keeps a bounded, de-duplicated recent-cases list', () => {
    const store = createAppStore();
    for (let i = 0; i < 12; i++)
      store.dispatch(
        workspaceActions.caseViewed({ id: `c${i}`, caseNumber: `CM-${i}`, title: 't' }),
      );
    store.dispatch(workspaceActions.caseViewed({ id: 'c5', caseNumber: 'CM-5', title: 't' }));
    const recent = store.getState().workspace.recentCases;
    expect(recent).toHaveLength(MAX_RECENT_CASES);
    expect(recent[0]!.id).toBe('c5');
    expect(new Set(recent.map((r) => r.id)).size).toBe(recent.length);
  });

  it('upserts saved views by name', () => {
    const store = createAppStore();
    store.dispatch(workspaceActions.saveView('My critical', '?priority=CRITICAL'));
    store.dispatch(workspaceActions.saveView('my critical', '?priority=CRITICAL&status=NEW'));
    expect(store.getState().workspace.savedViews).toEqual([
      expect.objectContaining({ name: 'my critical', query: '?priority=CRITICAL&status=NEW' }),
    ]);
  });

  it('persists only allow-listed, non-sensitive state (debounced)', async () => {
    vi.useFakeTimers();
    const save = vi.fn<(s: PersistedState) => void>();
    const store = createAppStore({ persistence: { load: () => null, save } });
    store.dispatch(preferencesActions.setColorMode('dark'));
    store.dispatch(preferencesActions.setLocale('es'));
    store.dispatch(sessionActions.authStatusChanged('authenticated'));
    await vi.advanceTimersByTimeAsync(300);
    expect(save).toHaveBeenCalledTimes(1);
    const saved = save.mock.calls[0]![0];
    expect(saved.preferences).toMatchObject({ colorMode: 'dark', locale: 'es' });
    expect(Object.keys(saved)).toEqual(['preferences', 'workspace']);
    expect(JSON.stringify(saved)).not.toContain('authenticated');
    vi.useRealTimers();
  });

  it('hydrates from persisted state and resolves system colour mode', () => {
    const store = createAppStore({
      preloaded: { preferences: { colorMode: 'system', locale: 'es' } },
    });
    expect(store.getState().preferences.locale).toBe('es');
    expect(resolveColorMode('system', 'dark')).toBe('dark');
    expect(resolveColorMode('light', 'dark')).toBe('light');
    expect(selectPersisted(store.getState()).workspace?.hiddenCaseColumns).toEqual([
      'category',
      'channel',
    ]);
  });
});
