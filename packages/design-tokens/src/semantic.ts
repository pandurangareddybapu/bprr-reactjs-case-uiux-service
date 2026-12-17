/**
 * Semantic colour roles shared by every platform. Themes (light/dark) provide
 * concrete values; MUI and React Native Paper themes are *derived* from these.
 */
export interface SemanticColors {
  background: string;
  surface: string;
  surfaceVariant: string;
  surfaceRaised: string;
  text: string;
  textSecondary: string;
  textDisabled: string;
  textInverse: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryHover: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  focusRing: string;
  overlay: string;
  link: string;
}

/**
 * Tones carry *meaning* (e.g. a breached SLA is `danger`). Every tone has a
 * foreground, background and border triple that meets WCAG AA contrast.
 */
export type Tone = 'neutral' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'danger';

export interface ToneColors {
  fg: string;
  bg: string;
  border: string;
  /** Solid fill for dots, bars and filled chips. */
  solid: string;
  onSolid: string;
}

export interface Theme {
  name: 'light' | 'dark';
  colors: SemanticColors;
  tones: Record<Tone, ToneColors>;
  chart: readonly string[];
}

export const TONES: readonly Tone[] = [
  'neutral',
  'primary',
  'secondary',
  'info',
  'success',
  'warning',
  'danger',
];

export const focusRing = {
  width: 2,
  offset: 2,
} as const;
