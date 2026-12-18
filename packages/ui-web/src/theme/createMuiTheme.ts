import {
  breakpoints,
  elevation,
  focusRing,
  fontFamily,
  layout,
  lightTheme,
  darkTheme,
  radius,
  typeScale,
  type Theme as TokenTheme,
} from '@cm/design-tokens';
import { createTheme, type PaletteOptions, type Theme } from '@mui/material/styles';

function palette(t: TokenTheme): PaletteOptions {
  const c = t.colors;
  return {
    mode: t.name,
    primary: { main: c.primary, dark: c.primaryHover, contrastText: c.onPrimary },
    secondary: { main: c.secondary, contrastText: c.onSecondary },
    success: { main: t.tones.success.solid, contrastText: t.tones.success.onSolid },
    warning: { main: t.tones.warning.solid, contrastText: t.tones.warning.onSolid },
    error: { main: t.tones.danger.solid, contrastText: t.tones.danger.onSolid },
    info: { main: t.tones.info.solid, contrastText: t.tones.info.onSolid },
    background: { default: c.background, paper: c.surface },
    text: { primary: c.text, secondary: c.textSecondary, disabled: c.textDisabled },
    divider: c.border,
  };
}

/**
 * Builds the MUI Core theme *from* the shared design tokens, with CSS variables
 * and both colour schemes so switching light/dark does not re-render the tree.
 */
export function createMuiTheme(): Theme {
  const ring = (color: string) => ({
    outline: `${focusRing.width}px solid ${color}`,
    outlineOffset: focusRing.offset,
  });
  return createTheme({
    cssVariables: { colorSchemeSelector: 'data-color-scheme', cssVarPrefix: 'mui' },
    colorSchemes: {
      light: { palette: palette(lightTheme) },
      dark: { palette: palette(darkTheme) },
    },
    breakpoints: { values: breakpoints },
    spacing: 4,
    shape: { borderRadius: radius.md },
    typography: {
      fontFamily: fontFamily.sans,
      fontSize: typeScale.body.fontSize,
      h1: {
        ...typeScale.h1,
        fontWeight: Number(typeScale.h1.fontWeight),
        lineHeight: `${typeScale.h1.lineHeight}px`,
      },
      h2: {
        ...typeScale.h2,
        fontWeight: Number(typeScale.h2.fontWeight),
        lineHeight: `${typeScale.h2.lineHeight}px`,
      },
      h3: {
        ...typeScale.h3,
        fontWeight: Number(typeScale.h3.fontWeight),
        lineHeight: `${typeScale.h3.lineHeight}px`,
      },
      h4: {
        ...typeScale.h4,
        fontWeight: Number(typeScale.h4.fontWeight),
        lineHeight: `${typeScale.h4.lineHeight}px`,
      },
      h5: {
        ...typeScale.title,
        fontWeight: Number(typeScale.title.fontWeight),
        lineHeight: `${typeScale.title.lineHeight}px`,
      },
      h6: {
        ...typeScale.title,
        fontWeight: Number(typeScale.title.fontWeight),
        lineHeight: `${typeScale.title.lineHeight}px`,
      },
      subtitle1: {
        fontSize: typeScale.bodyLarge.fontSize,
        lineHeight: `${typeScale.bodyLarge.lineHeight}px`,
      },
      subtitle2: {
        fontSize: typeScale.label.fontSize,
        fontWeight: 600,
        lineHeight: `${typeScale.label.lineHeight}px`,
      },
      body1: { fontSize: typeScale.body.fontSize, lineHeight: `${typeScale.body.lineHeight}px` },
      body2: { fontSize: typeScale.data.fontSize, lineHeight: `${typeScale.data.lineHeight}px` },
      caption: {
        fontSize: typeScale.caption.fontSize,
        lineHeight: `${typeScale.caption.lineHeight}px`,
      },
      overline: {
        fontSize: typeScale.overline.fontSize,
        letterSpacing: typeScale.overline.letterSpacing,
        fontWeight: 600,
      },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: (theme) => ({
          body: { WebkitFontSmoothing: 'antialiased' },
          ':focus-visible': ring(theme.vars?.palette.primary.main ?? lightTheme.colors.focusRing),
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              transitionDuration: '0.01ms !important',
              scrollBehavior: 'auto !important',
            },
          },
        }),
      },
      MuiButtonBase: { defaultProps: { disableRipple: false } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { minHeight: 36, borderRadius: radius.md },
          sizeLarge: { minHeight: layout.minTouchTarget },
        },
      },
      MuiIconButton: {
        styleOverrides: { root: { '&:focus-visible': ring(lightTheme.colors.focusRing) } },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundImage: 'none',
            border: `1px solid ${theme.vars?.palette.divider ?? lightTheme.colors.border}`,
          }),
        },
      },
      MuiCard: { styleOverrides: { root: { borderRadius: radius.lg } } },
      MuiAppBar: { styleOverrides: { root: { border: 'none', boxShadow: elevation[1].css } } },
      MuiDrawer: { styleOverrides: { paper: { border: 'none' } } },
      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiTooltip: { defaultProps: { arrow: true } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
      MuiLink: { defaultProps: { underline: 'hover' } },
    },
  });
}
