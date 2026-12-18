import { spacing } from '@cm/design-tokens';
import type { Customer } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useCustomers } from '@cm/query';
import { CustomerStatusBadge, EmptyState, ListRow, LoadingState } from '@cm/ui-native';
import { FlatList } from 'react-native';
import { openCustomer } from '../../navigation/routes';

export function CustomerSearchList({ q, header }: { q: string; header: React.ReactElement }) {
  const t = useT();
  const query = useCustomers({ q: q || undefined, page: 0, size: 30 }, q.length >= 2);
  return (
    <FlatList<Customer>
      data={q.length >= 2 ? (query.data?.content ?? []) : []}
      keyExtractor={(c) => c.id}
      ListHeaderComponent={header}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.xs }}
      renderItem={({ item }) => (
        <ListRow
          title={item.name}
          subtitle={`${item.customerNumber} · ${t(`enums.segment.${item.segment}`)}`}
          onPress={() => openCustomer(item.id)}
          right={<CustomerStatusBadge status={item.status} />}
        />
      )}
      ListEmptyComponent={
        q.length < 2 ? (
          <EmptyState title={t('customers.startSearch')} icon="customers" />
        ) : query.isPending ? (
          <LoadingState />
        ) : (
          <EmptyState title={t('customers.emptyTitle')} description={t('customers.emptyBody')} />
        )
      }
    />
  );
}
