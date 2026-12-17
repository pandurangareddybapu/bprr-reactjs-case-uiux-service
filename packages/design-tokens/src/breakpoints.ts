/** Min-width breakpoints (px), aligned with MUI defaults. */
export const breakpoints = {
  xs: 0,
  sm: 600,
  md: 900,
  lg: 1200,
  xl: 1536,
} as const;

export type BreakpointKey = keyof typeof breakpoints;

/** Viewport classes from the responsive-design table in the architecture guide. */
export type ViewportClass = 'mobile' | 'tablet' | 'laptop' | 'desktop';

export function viewportClass(width: number): ViewportClass {
  if (width < breakpoints.sm) return 'mobile';
  if (width < breakpoints.md) return 'tablet';
  if (width < breakpoints.lg) return 'laptop';
  return 'desktop';
}
