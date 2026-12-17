import { DEFAULT_LOCALE, type Locale } from '@cm/localization';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ColorModePreference = 'light' | 'dark' | 'system';
export type TableDensity = 'compact' | 'standard' | 'comfortable';

export interface PreferencesState {
  colorMode: ColorModePreference;
  locale: Locale;
  tableDensity: TableDensity;
  sidebarCollapsed: boolean;
  /** Mobile: require a local biometric check on app open (convenience gate only). */
  biometricLock: boolean;
}

export const initialPreferences: PreferencesState = {
  colorMode: 'system',
  locale: DEFAULT_LOCALE,
  tableDensity: 'standard',
  sidebarCollapsed: false,
  biometricLock: false,
};

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: initialPreferences,
  reducers: {
    setColorMode: (s, a: PayloadAction<ColorModePreference>) => void (s.colorMode = a.payload),
    setLocale: (s, a: PayloadAction<Locale>) => void (s.locale = a.payload),
    setTableDensity: (s, a: PayloadAction<TableDensity>) => void (s.tableDensity = a.payload),
    toggleSidebar: (s) => void (s.sidebarCollapsed = !s.sidebarCollapsed),
    setSidebarCollapsed: (s, a: PayloadAction<boolean>) => void (s.sidebarCollapsed = a.payload),
    setBiometricLock: (s, a: PayloadAction<boolean>) => void (s.biometricLock = a.payload),
    hydratePreferences: (s, a: PayloadAction<Partial<PreferencesState>>) => ({
      ...s,
      ...a.payload,
    }),
  },
});
