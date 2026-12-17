import { layout, type Tone } from '@cm/design-tokens';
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
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Text } from 'react-native-paper';
import { useTokens } from '../theme/ThemeProvider';

export function ToneBadge({ tone, label }: { tone: Tone; label: string }) {
  const t = useTokens().tones[tone];
  return (
    <View
      style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }]}
      accessible
      accessibilityLabel={label}
    >
      <View style={[styles.dot, { backgroundColor: t.solid }]} />
      <Text style={[styles.badgeText, { color: t.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: CaseStatus }) {
  const t = useT();
  return <ToneBadge tone={CASE_STATUS_META[status].tone} label={t(`enums.caseStatus.${status}`)} />;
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
      label={`${t('customers.riskRating')}: ${t(`enums.risk.${risk}`)}`}
    />
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const t = useT();
  return <ToneBadge tone={TASK_STATUS_TONE[status]} label={t(`workQueue.taskStatus.${status}`)} />;
}

export function SlaBadge({ state }: { state: SlaState }) {
  const t = useT();
  return <ToneBadge tone={SLA_STATE_META[state].tone} label={t(`enums.slaState.${state}`)} />;
}

export function PriorityIndicator({ priority }: { priority: Priority }) {
  const t = useT();
  const meta = PRIORITY_META[priority];
  const tokens = useTokens();
  const label = t(`enums.priority.${priority}`);
  return (
    <View style={styles.row} accessible accessibilityLabel={`${t('cases.priority')}: ${label}`}>
      <View style={styles.bars}>
        {[1, 2, 3, 4].map((bar) => (
          <View
            key={bar}
            style={{
              width: 3,
              height: 3 + bar * 2.75,
              borderRadius: 1,
              backgroundColor:
                bar <= meta.weight ? tokens.tones[meta.tone].solid : tokens.colors.border,
            }}
          />
        ))}
      </View>
      <Text variant="bodySmall" style={{ fontWeight: meta.weight >= 3 ? '600' : '400' }}>
        {label}
      </Text>
    </View>
  );
}

export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** SLA state + live remaining time. */
export function SlaCountdown({ sla }: { sla: SlaInput }) {
  const t = useT();
  const now = useNow();
  const snap = evaluateSla(sla, now);
  const time = formatDurationShort(snap.remainingMs);
  const text =
    snap.state === 'MET'
      ? t('sla.met')
      : snap.remainingMs < 0
        ? t('sla.overdue', { time })
        : t('sla.remaining', { time });
  return (
    <View style={styles.row}>
      <SlaBadge state={snap.state} />
      <Text variant="bodySmall" style={{ fontWeight: '600' }}>
        {text}
      </Text>
    </View>
  );
}

export function BreachBanner({ sla }: { sla: SlaInput }) {
  const t = useT();
  const now = useNow();
  const { state } = evaluateSla(sla, now);
  const tokens = useTokens();
  if (state !== 'BREACHED' && state !== 'AT_RISK') return null;
  const tone = tokens.tones[state === 'BREACHED' ? 'danger' : 'warning'];
  return (
    <Banner
      visible
      icon="alert-circle"
      style={{ backgroundColor: tone.bg }}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text style={{ color: tone.fg, fontWeight: '600' }}>
        {state === 'BREACHED' ? t('sla.breachAlertTitle') : t('sla.atRisk')}
      </Text>
      {'\n'}
      <Text style={{ color: tone.fg }}>
        {state === 'BREACHED' ? t('sla.breachAlertBody') : t('sla.atRiskAlertBody')}
      </Text>
    </Banner>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 12, fontWeight: '600', lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 14 },
  touch: { minHeight: layout.minTouchTarget },
});
