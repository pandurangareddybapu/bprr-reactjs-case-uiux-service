import type { Tone } from '@cm/design-tokens';
import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { useTone } from '../theme/useTokens';

export interface ToneBadgeProps {
  tone: Tone;
  label: string;
  /** Leading glyph; the text label is always rendered so colour is never the only signal. */
  icon?: ReactNode;
  size?: 'small' | 'medium';
  variant?: 'soft' | 'solid' | 'outline';
}

/** Design primitive: tone-coloured, text-labelled badge (WCAG 1.4.1 — not colour alone). */
export function ToneBadge({ tone, label, icon, size = 'small', variant = 'soft' }: ToneBadgeProps) {
  const t = useTone(tone);
  const solid = variant === 'solid';
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: size === 'small' ? 1.5 : 2,
        py: size === 'small' ? 0.25 : 0.5,
        borderRadius: 999,
        fontSize: size === 'small' ? 12 : 13,
        lineHeight: '18px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        color: solid ? t.onSolid : t.fg,
        bgcolor: solid ? t.solid : variant === 'outline' ? 'transparent' : t.bg,
        border: `1px solid ${solid ? t.solid : t.border}`,
      }}
    >
      {icon ?? (
        <Box
          component="span"
          aria-hidden
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: solid ? t.onSolid : t.solid,
            flexShrink: 0,
          }}
        />
      )}
      {label}
    </Box>
  );
}
