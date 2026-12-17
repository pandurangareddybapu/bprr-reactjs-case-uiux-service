import { toCssVariables, type ColorMode, getTheme } from '@cm/design-tokens';
import { CssBaseline, GlobalStyles } from '@mui/material';
import { ThemeProvider as MuiThemeProvider, useColorScheme } from '@mui/material/styles';
import { useEffect, useMemo, type ReactNode } from 'react';
import { createMuiTheme } from './createMuiTheme';

const theme = createMuiTheme();

function SchemeSync({ mode }: { mode: ColorMode }) {
  const { setMode } = useColorScheme();
  useEffect(() => setMode(mode), [mode, setMode]);
  return null;
}

/**
 * Applies the MUI theme plus `--cm-*` token variables for the active scheme,
 * so non-MUI CSS (charts, print, third-party widgets) follows the same tokens.
 */
export function CmThemeProvider({ mode, children }: { mode: ColorMode; children: ReactNode }) {
  const tokenVars = useMemo(() => toCssVariables(getTheme(mode)), [mode]);
  return (
    <MuiThemeProvider theme={theme} defaultMode={mode} disableTransitionOnChange>
      <SchemeSync mode={mode} />
      <CssBaseline enableColorScheme />
      <GlobalStyles styles={{ ':root': tokenVars }} />
      {children}
    </MuiThemeProvider>
  );
}

export { theme as cmMuiTheme };
