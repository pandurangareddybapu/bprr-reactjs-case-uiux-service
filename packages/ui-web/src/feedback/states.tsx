import { useT } from '@cm/localization/react';
import { Box, Button, CircularProgress, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { CircleExclamationPoint, Inbox, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  dense?: boolean;
  /** Use 'h1' when the empty state *is* the page (403/404). */
  titleComponent?: 'p' | 'h1' | 'h2';
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  dense,
  titleComponent = 'p',
}: EmptyStateProps) {
  return (
    <Stack
      role="status"
      sx={{
        alignItems: 'center',
        textAlign: 'center',
        gap: 1.5,
        py: dense ? 6 : 12,
        px: 4,
        color: 'text.secondary',
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 48,
          height: 48,
          borderRadius: '50%',
          bgcolor: 'action.hover',
        }}
      >
        {icon ?? <Inbox size={24} />}
      </Box>
      <Typography variant="h6" component={titleComponent} sx={{ color: 'text.primary' }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body1" sx={{ maxWidth: 420 }}>
          {description}
        </Typography>
      )}
      {action}
    </Stack>
  );
}

export interface ErrorStateProps {
  /** Translation key of a user-safe message (e.g. ApiError.messageKey). */
  messageKey?: string;
  /** Correlation ID to quote to support. */
  reference?: string;
  onRetry?: () => void;
  dense?: boolean;
}

/** Never shows raw server messages — only translated, user-safe text plus a reference. */
export function ErrorState({
  messageKey = 'errors.generic',
  reference,
  onRetry,
  dense,
}: ErrorStateProps) {
  const t = useT();
  return (
    <Stack
      role="alert"
      sx={{ alignItems: 'center', textAlign: 'center', gap: 1.5, py: dense ? 6 : 12, px: 4 }}
    >
      <Box aria-hidden sx={{ color: 'error.main' }}>
        <CircleExclamationPoint size={32} />
      </Box>
      <Typography variant="h6" component="p">
        {t(messageKey as Parameters<typeof t>[0])}
      </Typography>
      {reference && (
        <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
          {t('errors.reference', { id: reference })}
        </Typography>
      )}
      {onRetry && (
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={16} aria-hidden />}
          onClick={onRetry}
        >
          {t('app.retry')}
        </Button>
      )}
    </Stack>
  );
}

export function LoadingState({ label, inline }: { label?: string; inline?: boolean }) {
  const t = useT();
  return (
    <Stack
      role="status"
      aria-live="polite"
      direction={inline ? 'row' : 'column'}
      sx={{ alignItems: 'center', justifyContent: 'center', gap: 2, py: inline ? 2 : 12 }}
    >
      <CircularProgress size={inline ? 18 : 32} aria-hidden />
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label ?? t('app.loading')}
      </Typography>
    </Stack>
  );
}

export function TableSkeleton({ rows = 8, columns = 6 }: { rows?: number; columns?: number }) {
  const t = useT();
  return (
    <Box aria-busy="true" aria-label={t('app.loading')} sx={{ p: 2 }}>
      {Array.from({ length: rows }, (_, r) => (
        <Box
          key={r}
          sx={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 3, py: 1.5 }}
        >
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} variant="text" />
          ))}
        </Box>
      ))}
    </Box>
  );
}

export function CardSkeleton({ height = 120 }: { height?: number }) {
  return (
    <Paper sx={{ p: 4 }} aria-hidden>
      <Skeleton variant="text" width="40%" />
      <Skeleton variant="rounded" height={height} sx={{ mt: 2 }} />
    </Paper>
  );
}
