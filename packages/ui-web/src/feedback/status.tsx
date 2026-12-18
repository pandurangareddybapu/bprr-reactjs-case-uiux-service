import {
  CASE_STATUS_META,
  CUSTOMER_STATUS_TONE,
  evaluateSla,
  PRIORITY_META,
  RISK_TONE,
  SLA_STATE_META,
  TASK_STATUS_TONE,
  type CaseStatus,
  type CustomerStatus,
  type Priority,
  type RiskRating,
  type SlaInput,
  type SlaState,
  type TaskStatus,
} from '@cm/domain';
import { useT } from '@cm/localization/react';
import { formatDurationShort } from '@cm/shared-utils';
import { Alert, AlertTitle, Box, Tooltip, Typography } from '@mui/material';
import { Clock, TriangleExclamationPoint } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTone } from '../theme/useTokens';
import { ToneBadge } from './ToneBadge';

export function StatusBadge({ status, size }: { status: CaseStatus; size?: 'small' | 'medium' }) {
  const t = useT();
  return (
    <ToneBadge
      tone={CASE_STATUS_META[status].tone}
      label={t(`enums.caseStatus.${status}`)}
      size={size}
    />
  );
}

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  const t = useT();
  return (
    <ToneBadge tone={CUSTOMER_STATUS_TONE[status]} label={t(`enums.customerStatus.${status}`)} />
  );
}

export function RiskBadge({ risk }: { risk: RiskRating }) {
  const t = useT();
  return (
    <ToneBadge
      tone={RISK_TONE[risk]}
      variant="outline"
      label={`${t('customers.riskRating')}: ${t(`enums.risk.${risk}`)}`}
    />
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const t = useT();
  return <ToneBadge tone={TASK_STATUS_TONE[status]} label={t(`workQueue.taskStatus.${status}`)} />;
}

/** Priority shown as signal bars + text (shape and label, not colour alone). */
export function PriorityIndicator({
  priority,
  showLabel = true,
}: {
  priority: Priority;
  showLabel?: boolean;
}) {
  const t = useT();
  const meta = PRIORITY_META[priority];
  const tone = useTone(meta.tone);
  const label = t(`enums.priority.${priority}`);
  return (
    <Box
      component="span"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
      aria-label={showLabel ? undefined : label}
      role={showLabel ? undefined : 'img'}
    >
      <Box
        component="span"
        aria-hidden
        sx={{ display: 'inline-flex', alignItems: 'flex-end', gap: '2px', height: 14 }}
      >
        {[1, 2, 3, 4].map((bar) => (
          <Box
            key={bar}
            component="span"
            sx={{
              width: 3,
              height: 3 + bar * 2.75,
              borderRadius: 1,
              bgcolor: bar <= meta.weight ? tone.solid : 'divider',
            }}
          />
        ))}
      </Box>
      {showLabel && (
        <Typography
          component="span"
          variant="body2"
          sx={{ fontWeight: meta.weight >= 3 ? 600 : 400 }}
        >
          {label}
        </Typography>
      )}
    </Box>
  );
}

/** Re-renders periodically so countdowns stay current without refetching. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function SlaIndicator({ state }: { state: SlaState }) {
  const t = useT();
  return (
    <ToneBadge
      tone={SLA_STATE_META[state].tone}
      label={t(`enums.slaState.${state}`)}
      icon={state === 'BREACHED' ? <TriangleExclamationPoint size={12} aria-hidden /> : undefined}
    />
  );
}

/** Live SLA countdown: state badge + "3h 12m left" / "2h overdue". */
export function SlaCountdown({ sla, compact = false }: { sla: SlaInput; compact?: boolean }) {
  const t = useT();
  const now = useNow();
  const snap = evaluateSla(sla, now);
  const tone = useTone(SLA_STATE_META[snap.state].tone);
  const time = formatDurationShort(snap.remainingMs);
  const text =
    snap.state === 'MET'
      ? t('sla.met')
      : snap.remainingMs < 0
        ? t('sla.overdue', { time })
        : t('sla.remaining', { time });
  if (compact) {
    return (
      <Tooltip title={t(`enums.slaState.${snap.state}`)}>
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: tone.solid,
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          <Clock size={14} aria-hidden />
          <span>{text}</span>
        </Box>
      </Tooltip>
    );
  }
  const progress = Math.min(1, Math.max(0, snap.elapsedFraction));
  return (
    <Box sx={{ display: 'grid', gap: 1, minWidth: 180 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <SlaIndicator state={snap.state} />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {text}
        </Typography>
      </Box>
      <Box
        role="progressbar"
        aria-label={t('cases.sla')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', overflow: 'hidden' }}
      >
        <Box
          sx={{
            width: `${progress * 100}%`,
            height: '100%',
            bgcolor: tone.solid,
            transition: 'width 300ms',
          }}
        />
      </Box>
    </Box>
  );
}

/** Prominent alert for breached / at-risk cases. Renders nothing when on track. */
export function BreachAlert({ sla }: { sla: SlaInput }) {
  const t = useT();
  const now = useNow();
  const { state } = evaluateSla(sla, now);
  if (state !== 'BREACHED' && state !== 'AT_RISK') return null;
  const breached = state === 'BREACHED';
  return (
    <Alert severity={breached ? 'error' : 'warning'} role="alert" variant="outlined">
      <AlertTitle>{breached ? t('sla.breachAlertTitle') : t('sla.atRisk')}</AlertTitle>
      {breached ? t('sla.breachAlertBody') : t('sla.atRiskAlertBody')}
    </Alert>
  );
}
