import { getTheme, type Theme, type Tone } from '@cm/design-tokens';
import { useColorScheme } from '@mui/material/styles';

/** Current token theme (for components that need raw values, e.g. Recharts). */
export function useTokenTheme(): Theme {
  const { mode, systemMode } = useColorScheme();
  const resolved = mode === 'system' ? systemMode : mode;
  return getTheme(resolved === 'dark' ? 'dark' : 'light');
}

export function useTone(tone: Tone) {
  return useTokenTheme().tones[tone];
}
