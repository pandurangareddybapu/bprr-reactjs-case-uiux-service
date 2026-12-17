import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface RecentCase {
  id: string;
  caseNumber: string;
  title: string;
}

/** A named, shareable case search. `query` is a URL search string (no PII by design). */
export interface SavedView {
  id: string;
  name: string;
  query: string;
}

export interface WorkspaceState {
  /** Non-sensitive identifiers only: case number + title for quick navigation. */
  recentCases: RecentCase[];
  savedViews: SavedView[];
  selectedTeamId: string | null;
  hiddenCaseColumns: string[];
}

export const MAX_RECENT_CASES = 8;
export const MAX_SAVED_VIEWS = 20;

export const initialWorkspace: WorkspaceState = {
  recentCases: [],
  savedViews: [],
  selectedTeamId: null,
  hiddenCaseColumns: ['category', 'channel'],
};

export const workspaceSlice = createSlice({
  name: 'workspace',
  initialState: initialWorkspace,
  reducers: {
    caseViewed(s, a: PayloadAction<RecentCase>) {
      s.recentCases = [a.payload, ...s.recentCases.filter((c) => c.id !== a.payload.id)].slice(
        0,
        MAX_RECENT_CASES,
      );
    },
    saveView: {
      reducer(s, a: PayloadAction<SavedView>) {
        const existing = s.savedViews.findIndex(
          (v) => v.name.toLowerCase() === a.payload.name.toLowerCase(),
        );
        if (existing >= 0)
          s.savedViews[existing] = { ...a.payload, id: s.savedViews[existing]!.id };
        else s.savedViews = [...s.savedViews, a.payload].slice(-MAX_SAVED_VIEWS);
      },
      prepare: (name: string, query: string) => ({
        payload: { id: nanoid(), name: name.trim(), query },
      }),
    },
    deleteView: (s, a: PayloadAction<string>) =>
      void (s.savedViews = s.savedViews.filter((v) => v.id !== a.payload)),
    selectTeam: (s, a: PayloadAction<string | null>) => void (s.selectedTeamId = a.payload),
    toggleCaseColumn(s, a: PayloadAction<string>) {
      s.hiddenCaseColumns = s.hiddenCaseColumns.includes(a.payload)
        ? s.hiddenCaseColumns.filter((c) => c !== a.payload)
        : [...s.hiddenCaseColumns, a.payload];
    },
    hydrateWorkspace: (s, a: PayloadAction<Partial<WorkspaceState>>) => ({ ...s, ...a.payload }),
    clearWorkspace: () => initialWorkspace,
  },
});
