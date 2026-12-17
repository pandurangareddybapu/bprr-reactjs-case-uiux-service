import { percentChange } from '@cm/domain';
import { useFormat } from '@cm/localization/react';
import { Box, Paper, Skeleton, Typography } from '@mui/material';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTone } from '../theme/useTokens';

/**
 * Trend arrow + percentage. `goodWhen` decides colour semantics: for "breached"
 * a decrease is good. Direction is conveyed by icon and sign, not colour alone.
 */
export function TrendIndicator({
  current,
  previous,
  goodWhen = 'up',
  label,
}: {
  current: number;
  previous: number;
  goodWhen?: 'up' | 'down';
  label?: string;
}) {
  const f = useFormat();
  const change = percentChange(current, previous);
  const up = (change ?? 0) > 0;
  const flat = change === null || Math.abs(change) < 0.005;
  const good = flat ? null : up === (goodWhen === 'up');
  const tone = useTone(good === null ? 'neutral' : good ? 'success' : 'danger');
  const IconC = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        color: tone.solid,
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      <IconC size={14} aria-hidden />
      {flat ? '0%' : `${up ? '+' : ''}${f.percent(change!, 1)}`}
      {label && (
        <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400, ml: 0.5 }}>
          {label}
        </Box>
      )}
    </Box>
  );
}

export interface KpiCardProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  trend?: ReactNode;
  loading?: boolean;
  emphasis?: 'danger' | 'warning';
}

export function KpiCard({ label, value, icon, trend, loading, emphasis }: KpiCardProps) {
  const tone = useTone(emphasis ?? 'neutral');
  return (
    <Paper
      component="article"
      aria-label={label}
      sx={{
        p: 4,
        borderRadius: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        borderLeft: emphasis ? `4px solid ${tone.solid}` : undefined,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: 'text.secondary',
        }}
      >
        <Typography variant="body2" component="h3" sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
        <Box aria-hidden>{icon}</Box>
      </Box>
      {loading ? (
        <Skeleton variant="text" width="50%" sx={{ fontSize: 32 }} />
      ) : (
        <Typography sx={{ fontSize: 30, lineHeight: '38px', fontWeight: 700 }}>{value}</Typography>
      )}
      {!loading && trend}
    </Paper>
  );
}
