import type { Theme } from '../semantic';
import { darkTheme } from './dark';
import { lightTheme } from './light';

export { darkTheme, lightTheme };

export type ColorMode = 'light' | 'dark';

export const themes: Record<ColorMode, Theme> = { light: lightTheme, dark: darkTheme };

export function getTheme(mode: ColorMode): Theme {
  return themes[mode];
}
