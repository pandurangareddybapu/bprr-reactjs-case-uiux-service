import { PERMISSIONS } from '@cm/auth-core';
import { useT } from '@cm/localization/react';
import { useCases, useCustomer } from '@cm/query';
import { CaseCard, CustomerSummary, Screen, SectionCard } from '@cm/ui-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button } from 'react-native-paper';
import { QueryState } from '../../components/QueryState';
import { openCase } from '../../navigation/routes';
import { useAuth } from '../../services/AuthProvider';

export function CustomerScreen() {
  const t = useT();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const { can } = useAuth();
  const customer = useCustomer(id);
  const cases = useCases({
    customerId: id,
    page: 0,
    size: 10,
    sort: { field: 'updatedAt', direction: 'desc' },
  });
  return (
    <QueryState query={customer}>
      {(c) => (
        <>
          <Stack.Screen options={{ title: c.customerNumber }} />
          <Screen
            safeBottom
            onRefresh={() => void customer.refetch()}
            refreshing={customer.isRefetching}
          >
            <SectionCard>
              <CustomerSummary customer={c} />
            </SectionCard>
            {can(PERMISSIONS.caseCreate) && (
              <Button
                mode="contained"
                icon="plus"
                onPress={() =>
                  router.push({ pathname: '/cases/new', params: { customerId: c.id } })
                }
                contentStyle={{ minHeight: 48 }}
              >
                {t('cases.newCase')}
              </Button>
            )}
            <SectionCard title={`${t('customers.cases')} (${cases.data?.totalElements ?? 0})`}>
              {(cases.data?.content ?? []).map((x) => (
                <CaseCard key={x.id} item={x} onPress={() => openCase(x.id)} />
              ))}
            </SectionCard>
          </Screen>
        </>
      )}
    </QueryState>
  );
}
