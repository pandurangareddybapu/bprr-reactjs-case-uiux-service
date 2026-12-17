import { spacing } from '@cm/design-tokens';
import {
  percentChange,
  WORKFLOW_STEPS,
  workflowStepIndex,
  type Activity,
  type CaseStatus,
  type CaseSummary,
  type Customer,
  type Task,
} from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { debounce, initials } from '@cm/shared-utils';
import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar, Card, Searchbar, Text } from 'react-native-paper';
import { useTokens } from '../theme/ThemeProvider';
import {
  CustomerStatusBadge,
  PriorityIndicator,
  RiskBadge,
  SlaCountdown,
  StatusBadge,
  TaskStatusBadge,
} from './status';
import { KeyValueRow } from './layout';

/** Case list card for FlatList rows. Memoised: list rows re-render often. */
export const CaseCard = memo(function CaseCard({
  item,
  onPress,
}: {
  item: CaseSummary;
  onPress: (item: CaseSummary) => void;
}) {
  const t = useT();
  const tokens = useTokens();
  return (
    <Card
      mode="outlined"
      style={styles.card}
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.caseNumber}, ${item.title}, ${t(`enums.caseStatus.${item.status}`)}, ${t(`enums.priority.${item.priority}`)}`}
      accessibilityHint={t('cases.overview')}
    >
      <Card.Content style={{ gap: spacing.sm }}>
        <View style={styles.between}>
          <Text variant="labelSmall" style={{ color: tokens.colors.textSecondary }}>
            {item.caseNumber}
          </Text>
          <StatusBadge status={item.status} />
        </View>
        <Text variant="titleSmall" numberOfLines={2}>
          {item.title}
        </Text>
        <Text variant="bodySmall" style={{ color: tokens.colors.textSecondary }} numberOfLines={1}>
          {item.customerName} · {item.assigneeName ?? t('cases.unassigned')}
        </Text>
        <View style={styles.between}>
          <PriorityIndicator priority={item.priority} />
          <SlaCountdown sla={item} />
        </View>
      </Card.Content>
    </Card>
  );
});

export const TaskCard = memo(function TaskCard({
  task,
  onPress,
  action,
}: {
  task: Task;
  onPress: (task: Task) => void;
  action?: ReactNode;
}) {
  return (
    <Card
      mode="outlined"
      style={styles.card}
      onPress={() => onPress(task)}
      accessibilityRole="button"
      accessibilityLabel={`${task.caseNumber}, ${task.title}`}
    >
      <Card.Content style={{ gap: spacing.sm }}>
        <View style={styles.between}>
          <Text variant="labelSmall">{task.caseNumber}</Text>
          <TaskStatusBadge status={task.status} />
        </View>
        <Text variant="titleSmall">{task.title}</Text>
        <View style={styles.between}>
          <PriorityIndicator priority={task.priority} />
          {action}
        </View>
      </Card.Content>
    </Card>
  );
});

export function KpiTile({
  label,
  value,
  current,
  previous,
  goodWhen = 'up',
  emphasis,
}: {
  label: string;
  value: string | number;
  current?: number;
  previous?: number;
  goodWhen?: 'up' | 'down';
  emphasis?: 'danger' | 'warning';
}) {
  const tokens = useTokens();
  const f = useFormat();
  const change =
    current !== undefined && previous !== undefined ? percentChange(current, previous) : null;
  const good =
    change === null || Math.abs(change) < 0.005 ? null : change > 0 === (goodWhen === 'up');
  const color =
    good === null
      ? tokens.colors.textSecondary
      : good
        ? tokens.tones.success.solid
        : tokens.tones.danger.solid;
  return (
    <Card
      mode="outlined"
      style={[
        styles.kpi,
        emphasis && { borderLeftWidth: 4, borderLeftColor: tokens.tones[emphasis].solid },
      ]}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Card.Content style={{ gap: 4 }}>
        <Text variant="bodySmall" style={{ color: tokens.colors.textSecondary }}>
          {label}
        </Text>
        <Text variant="headlineSmall" style={{ fontWeight: '700' }}>
          {value}
        </Text>
        {change !== null && (
          <Text variant="labelSmall" style={{ color }}>
            {change > 0 ? '▲ +' : change < 0 ? '▼ ' : ''}
            {f.percent(change, 1)}
          </Text>
        )}
      </Card.Content>
    </Card>
  );
}

export function SearchBar({
  value,
  onChange,
  placeholder,
  debounceMs = 300,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  debounceMs?: number;
}) {
  const [draft, setDraft] = useState(value);
  const emit = useMemo(() => debounce(onChange, debounceMs), [onChange, debounceMs]);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => () => emit.cancel(), [emit]);
  return (
    <Searchbar
      value={draft}
      placeholder={placeholder}
      accessibilityLabel={placeholder}
      onChangeText={(text) => {
        setDraft(text);
        emit(text);
      }}
      onSubmitEditing={() => emit.flush()}
      onClearIconPress={() => {
        emit.cancel();
        onChange('');
      }}
      style={{ borderRadius: 12 }}
    />
  );
}

export function CustomerSummary({ customer }: { customer: Customer }) {
  const t = useT();
  const f = useFormat();
  const tokens = useTokens();
  const masked = customer.sensitiveMasked;
  const maskNote = masked ? ` (${t('customers.masked')})` : '';
  return (
    <View style={{ gap: spacing.md }}>
      <View style={[styles.row, { gap: spacing.md }]}>
        <Avatar.Text
          size={48}
          label={initials(customer.name)}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="titleMedium" accessibilityRole="header">
            {customer.name}
          </Text>
          <Text variant="bodySmall" style={{ color: tokens.colors.textSecondary }}>
            {customer.customerNumber}
          </Text>
          <View style={[styles.row, { flexWrap: 'wrap' }]}>
            <CustomerStatusBadge status={customer.status} />
            <RiskBadge risk={customer.riskRating} />
          </View>
        </View>
      </View>
      <View>
        <KeyValueRow label={t('customers.email')} value={customer.email + maskNote} />
        <KeyValueRow label={t('customers.phone')} value={customer.phone + maskNote} />
        <KeyValueRow
          label={t('customers.segment')}
          value={t(`enums.segment.${customer.segment}`)}
        />
        <KeyValueRow label={t('customers.openCases')} value={customer.openCases} />
        <KeyValueRow label={t('customers.customerSince')} value={f.date(customer.createdAt)} last />
      </View>
    </View>
  );
}

export function ActivityTimeline({ items }: { items: Activity[] }) {
  const t = useT();
  const f = useFormat();
  const tokens = useTokens();
  return (
    <View accessibilityRole="list">
      {items.map((a, i) => (
        <View
          key={a.id}
          style={styles.timelineItem}
          accessible
          accessibilityLabel={`${a.actorName} ${t(`enums.activity.${a.type}`)} ${a.toValue ?? ''} ${a.message ?? ''}, ${f.relative(a.createdAt)}`}
        >
          <View style={styles.timelineRail}>
            <View style={[styles.timelineDot, { backgroundColor: tokens.colors.primary }]} />
            {i < items.length - 1 && (
              <View style={[styles.timelineLine, { backgroundColor: tokens.colors.border }]} />
            )}
          </View>
          <View style={{ flex: 1, gap: 4, paddingBottom: spacing.lg }}>
            <Text variant="bodyMedium">
              <Text style={{ fontWeight: '600' }}>{a.actorName}</Text>{' '}
              {t(`enums.activity.${a.type}`)}
              {a.toValue
                ? `: ${a.type === 'STATUS_CHANGED' ? t(`enums.caseStatus.${a.toValue as CaseStatus}`) : a.toValue}`
                : ''}
            </Text>
            {a.message && (
              <View
                style={{
                  backgroundColor: tokens.colors.surfaceVariant,
                  padding: spacing.sm,
                  borderRadius: 8,
                }}
              >
                <Text variant="bodySmall">{a.message}</Text>
              </View>
            )}
            <Text variant="labelSmall" style={{ color: tokens.colors.textSecondary }}>
              {f.relative(a.createdAt)}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Compact horizontal lifecycle indicator. */
export function WorkflowSteps({ status }: { status: CaseStatus }) {
  const t = useT();
  const tokens = useTokens();
  const active = workflowStepIndex(status);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${t('cases.workflow')}: ${t(`enums.caseStatus.${status}`)}`}
    >
      {WORKFLOW_STEPS.map((step, i) => {
        const done = i <= active;
        return (
          <View key={step} style={{ flex: 1, gap: 4 }}>
            <View
              style={{
                height: 4,
                borderRadius: 2,
                backgroundColor: done ? tokens.colors.primary : tokens.colors.border,
              }}
            />
            <Text
              variant="labelSmall"
              numberOfLines={1}
              style={{ color: done ? tokens.colors.text : tokens.colors.textSecondary }}
            >
              {t(`enums.caseStatus.${step}`)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/** Pressable list row with ≥48dp touch target. */
export function ListRow({
  title,
  subtitle,
  right,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const tokens = useTokens();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.listRow,
        { backgroundColor: pressed ? tokens.colors.surfaceVariant : 'transparent' },
      ]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyLarge">{title}</Text>
        {subtitle && (
          <Text variant="bodySmall" style={{ color: tokens.colors.textSecondary }}>
            {subtitle}
          </Text>
        )}
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12 },
  kpi: { borderRadius: 12, flexGrow: 1, flexBasis: '45%' },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  timelineItem: { flexDirection: 'row', gap: spacing.md },
  timelineRail: { alignItems: 'center', width: 12 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  timelineLine: { width: 2, flex: 1, marginTop: 2 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
});
