/**
 * Raw colour ramps. Components never use these directly — they consume the
 * semantic tokens in `semantic.ts`/`themes/*`, which map these ramps to roles.
 */
export const palette = {
  white: '#FFFFFF',
  black: '#000000',
  blue: {
    50: '#EEF4FF',
    100: '#D9E6FF',
    200: '#B4CCFF',
    300: '#84A9F5',
    400: '#5585E6',
    500: '#2F66D0',
    600: '#1F4FB0',
    700: '#1A3F8C',
    800: '#16336F',
    900: '#102552',
  },
  neutral: {
    25: '#FAFBFC',
    50: '#F4F6F8',
    100: '#E9EDF1',
    200: '#D5DBE1',
    300: '#B6C0CA',
    400: '#8C98A4',
    500: '#66727F',
    600: '#4B5663',
    700: '#353E49',
    800: '#232A33',
    850: '#1C232B',
    900: '#161B21',
    950: '#0E1216',
  },
  green: {
    50: '#ECF8F0',
    100: '#D2EFDC',
    300: '#7FCB98',
    500: '#2E9455',
    600: '#217A44',
    700: '#1A6136',
    800: '#144A2A',
    900: '#12351F',
  },
  amber: {
    50: '#FFF7E6',
    100: '#FDEAC0',
    300: '#F5BE5A',
    500: '#C98A0E',
    600: '#9A6700',
    700: '#7A5200',
    800: '#5C3D00',
    900: '#3A2A05',
  },
  red: {
    50: '#FDEEEE',
    100: '#FAD4D4',
    300: '#EE8B8B',
    500: '#D23B3B',
    600: '#B42828',
    700: '#8F1F1F',
    800: '#6B1717',
    900: '#3D1414',
  },
  cyan: {
    50: '#E8F6FA',
    100: '#C9EAF3',
    300: '#6FC3DB',
    500: '#1B8AAB',
    600: '#137291',
    700: '#0F5B74',
    800: '#0B4457',
    900: '#0B2E3A',
  },
  violet: {
    50: '#F3EFFE',
    100: '#E3DAFC',
    300: '#AE97F2',
    500: '#7451D6',
    600: '#5E3DBA',
    700: '#4A2F93',
    800: '#382470',
    900: '#251845',
  },
} as const;

/** Categorical series colours for charts (validated for distinctness in both themes). */
export const chartSeries = {
  light: ['#1F4FB0', '#1B8AAB', '#5E3DBA', '#C98A0E', '#217A44', '#B42828'],
  dark: ['#84A9F5', '#6FC3DB', '#AE97F2', '#F5BE5A', '#7FCB98', '#EE8B8B'],
} as const;

function channel(hex: string, i: number): number {
  const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.x relative luminance of a #RRGGBB colour. */
export function luminance(hex: string): number {
  return 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
}

/** WCAG contrast ratio between two #RRGGBB colours (1 – 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Adds an alpha channel to a #RRGGBB colour → #RRGGBBAA. */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`.toUpperCase();
}
