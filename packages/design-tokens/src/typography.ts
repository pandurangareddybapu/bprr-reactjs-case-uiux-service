/** System font stacks: no font files are bundled, so no font licence review is needed. */
export const fontFamily = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
  /** React Native resolves the platform default when fontFamily is undefined. */
  native: undefined,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export interface TextStyleToken {
  fontSize: number;
  lineHeight: number;
  fontWeight: (typeof fontWeight)[keyof typeof fontWeight];
  letterSpacing?: number;
}

/** Type scale in px. Line heights are absolute so web and native render identically. */
export const typeScale = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: fontWeight.bold, letterSpacing: -0.25 },
  h1: { fontSize: 28, lineHeight: 36, fontWeight: fontWeight.bold },
  h2: { fontSize: 24, lineHeight: 32, fontWeight: fontWeight.semibold },
  h3: { fontSize: 20, lineHeight: 28, fontWeight: fontWeight.semibold },
  h4: { fontSize: 18, lineHeight: 26, fontWeight: fontWeight.semibold },
  title: { fontSize: 16, lineHeight: 24, fontWeight: fontWeight.semibold },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: fontWeight.regular },
  body: { fontSize: 14, lineHeight: 20, fontWeight: fontWeight.regular },
  label: { fontSize: 13, lineHeight: 18, fontWeight: fontWeight.medium, letterSpacing: 0.1 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: fontWeight.regular, letterSpacing: 0.2 },
  overline: { fontSize: 11, lineHeight: 16, fontWeight: fontWeight.semibold, letterSpacing: 0.8 },
  /** Dense data-table cells. */
  data: { fontSize: 13, lineHeight: 18, fontWeight: fontWeight.regular },
} as const satisfies Record<string, TextStyleToken>;

export type TypeScaleKey = keyof typeof typeScale;
