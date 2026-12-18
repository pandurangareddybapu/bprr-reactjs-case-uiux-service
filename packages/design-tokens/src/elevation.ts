export interface ElevationToken {
  /** CSS box-shadow for web. */
  css: string;
  /** React Native shadow props (iOS) + elevation (Android). */
  native: {
    shadowColor: string;
    shadowOpacity: number;
    shadowRadius: number;
    shadowOffset: { width: number; height: number };
    elevation: number;
  };
}

function level(y: number, blur: number, opacity: number, androidElevation: number): ElevationToken {
  return {
    css:
      y === 0
        ? 'none'
        : `0 ${y}px ${blur}px rgba(16, 27, 33, ${opacity}), 0 0 1px rgba(16, 27, 33, 0.12)`,
    native: {
      shadowColor: '#101B21',
      shadowOpacity: opacity,
      shadowRadius: blur / 2,
      shadowOffset: { width: 0, height: y },
      elevation: androidElevation,
    },
  };
}

export const elevation = {
  0: level(0, 0, 0, 0),
  1: level(1, 3, 0.08, 1),
  2: level(2, 8, 0.1, 3),
  3: level(6, 16, 0.12, 6),
  4: level(12, 32, 0.16, 12),
} as const;

export type ElevationLevel = keyof typeof elevation;
