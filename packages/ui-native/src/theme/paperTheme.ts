import {
  darkTheme,
  lightTheme,
  radius,
  typeScale,
  type ColorMode,
  type Theme as TokenTheme,
} from '@cm/design-tokens';
import { configureFonts, MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

/** Maps shared semantic tokens onto React Native Paper's MD3 colour roles. */
export function createPaperTheme(mode: ColorMode): MD3Theme {
  const t: TokenTheme = mode === 'dark' ? darkTheme : lightTheme;
  const base = mode === 'dark' ? MD3DarkTheme : MD3LightTheme;
  const c = t.colors;
  return {
    ...base,
    dark: mode === 'dark',
    roundness: radius.md / 4,
    fonts: configureFonts({
      config: {
        bodyMedium: { fontSize: typeScale.body.fontSize, lineHeight: typeScale.body.lineHeight },
        bodyLarge: {
          fontSize: typeScale.bodyLarge.fontSize,
          lineHeight: typeScale.bodyLarge.lineHeight,
        },
        titleMedium: {
          fontSize: typeScale.title.fontSize,
          lineHeight: typeScale.title.lineHeight,
          fontWeight: typeScale.title.fontWeight,
        },
        titleLarge: {
          fontSize: typeScale.h3.fontSize,
          lineHeight: typeScale.h3.lineHeight,
          fontWeight: typeScale.h3.fontWeight,
        },
        headlineSmall: {
          fontSize: typeScale.h2.fontSize,
          lineHeight: typeScale.h2.lineHeight,
          fontWeight: typeScale.h2.fontWeight,
        },
        labelLarge: {
          fontSize: typeScale.label.fontSize + 1,
          lineHeight: typeScale.label.lineHeight + 2,
          fontWeight: typeScale.label.fontWeight,
        },
      },
    }),
    colors: {
      ...base.colors,
      primary: c.primary,
      onPrimary: c.onPrimary,
      primaryContainer: c.primaryContainer,
      onPrimaryContainer: c.onPrimaryContainer,
      secondary: c.secondary,
      onSecondary: c.onSecondary,
      secondaryContainer: t.tones.secondary.bg,
      onSecondaryContainer: t.tones.secondary.fg,
      tertiary: t.tones.info.solid,
      tertiaryContainer: t.tones.info.bg,
      onTertiaryContainer: t.tones.info.fg,
      background: c.background,
      onBackground: c.text,
      surface: c.surface,
      onSurface: c.text,
      surfaceVariant: c.surfaceVariant,
      onSurfaceVariant: c.textSecondary,
      outline: c.borderStrong,
      outlineVariant: c.border,
      error: c.danger,
      onError: t.tones.danger.onSolid,
      errorContainer: t.tones.danger.bg,
      onErrorContainer: t.tones.danger.fg,
      inverseSurface: c.text,
      inverseOnSurface: c.surface,
      inversePrimary: mode === 'dark' ? lightTheme.colors.primary : darkTheme.colors.primary,
      backdrop: c.overlay,
      elevation: {
        ...base.colors.elevation,
        level0: 'transparent',
        level1: c.surface,
        level2: c.surfaceRaised,
        level3: c.surfaceRaised,
      },
    },
  };
}
