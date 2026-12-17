/** 4 px spacing grid. `space(4)` = 16 px. */
export const SPACING_UNIT = 4;

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export function space(multiplier: number): number {
  return multiplier * SPACING_UNIT;
}

export const radius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
} as const;

/** Layout constants shared by the web shell and native screens. */
export const layout = {
  sidebarWidth: 264,
  sidebarCollapsedWidth: 72,
  headerHeight: 64,
  contentMaxWidth: 1440,
  detailPanelWidth: 420,
  /** WCAG 2.2 target size (AA is 24px; we follow platform guidance of 44/48). */
  minTouchTarget: 48,
  minPointerTarget: 32,
} as const;

export const motion = {
  durationFast: 120,
  durationBase: 200,
  durationSlow: 320,
  easingStandard: 'cubic-bezier(0.2, 0, 0, 1)',
} as const;

export const zIndex = {
  base: 0,
  sticky: 100,
  header: 1100,
  drawer: 1200,
  modal: 1300,
  toast: 1400,
  tooltip: 1500,
} as const;
