import type { ColorMode } from '@cm/design-tokens';
import type { RootState } from './store';

export const selectPreferences = (s: RootState) => s.preferences;
export const selectLocale = (s: RootState) => s.preferences.locale;
export const selectColorModePreference = (s: RootState) => s.preferences.colorMode;
export const selectSidebarCollapsed = (s: RootState) => s.preferences.sidebarCollapsed;
export const selectTableDensity = (s: RootState) => s.preferences.tableDensity;
export const selectRecentCases = (s: RootState) => s.workspace.recentCases;
export const selectSavedViews = (s: RootState) => s.workspace.savedViews;
export const selectSelectedTeamId = (s: RootState) => s.workspace.selectedTeamId;
export const selectHiddenCaseColumns = (s: RootState) => s.workspace.hiddenCaseColumns;
export const selectAuthStatus = (s: RootState) => s.session.status;
export const selectOnline = (s: RootState) => s.session.online;
export const selectLocked = (s: RootState) => s.session.locked;

/** Resolves 'system' against the platform's current scheme. */
export function resolveColorMode(
  preference: RootState['preferences']['colorMode'],
  systemScheme: 'light' | 'dark' | null | undefined,
): ColorMode {
  return preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
}
