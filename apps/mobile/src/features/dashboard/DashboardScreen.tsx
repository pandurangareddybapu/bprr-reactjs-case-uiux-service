import { spacing } from '@cm/design-tokens';
import { useFormat, useT } from '@cm/localization/react';
import { useDashboardSummary } from '@cm/query';
import { CaseCard, KpiTile, Screen, SectionCard } from '@cm/ui-native';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { QueryState } from '../../components/QueryState';
import { openCase } from '../../navigation/routes';
import { useAuth } from '../../services/AuthProvider';

export function DashboardScreen() {
  const t = useT();
  const f = useFormat();
  const { user } = useAuth();
  const summary = useDashboardSummary();
  return (
    <Screen refreshing={summary.isRefetching} onRefresh={() => void summary.refetch()}>
      <Text variant="bodyMedium">{t('auth.signedInAs', { name: user?.displayName ?? '' })}</Text>
      <QueryState query={summary}>
        {(d) => (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
              <KpiTile
                label={t('dashboard.openCases')}
                value={f.number(d.openCases.value)}
                current={d.openCases.value}
                previous={d.openCases.previous}
                goodWhen="down"
              />
              <KpiTile
                label={t('dashboard.slaAtRisk')}
                value={f.number(d.slaAtRisk.value)}
                current={d.slaAtRisk.value}
                previous={d.slaAtRisk.previous}
                goodWhen="down"
                emphasis="warning"
              />
              <KpiTile
                label={t('dashboard.slaBreached')}
                value={f.number(d.slaBreached.value)}
                current={d.slaBreached.value}
                previous={d.slaBreached.previous}
                goodWhen="down"
                emphasis="danger"
              />
              <KpiTile
                label={t('dashboard.resolvedToday')}
                value={f.number(d.resolvedToday.value)}
                current={d.resolvedToday.value}
                previous={d.resolvedToday.previous}
              />
            </View>
            <SectionCard title={t('dashboard.atRiskList')}>
              {d.attention.map((c) => (
                <CaseCard key={c.id} item={c} onPress={(x) => openCase(x.id)} />
              ))}
            </SectionCard>
          </>
        )}
      </QueryState>
    </Screen>
  );
}
