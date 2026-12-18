import { spacing } from '@cm/design-tokens';
import type { CaseSearchCriteria, CaseSummary } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { CaseCard, EmptyState, ErrorState, LoadingState } from '@cm/ui-native';
import { normalizeError } from '@cm/api-client';
import { useCallback } from 'react';
import { FlatList, View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { openCase } from '../../navigation/routes';
import { useInfiniteCases } from './useInfiniteCases';

/** Virtualised, paginated case list (FlatList) with pull-to-refresh. */
export function CaseListView({
  criteria,
  header,
}: {
  criteria: Omit<CaseSearchCriteria, 'page'>;
  header?: React.ReactElement;
}) {
  const t = useT();
  const query = useInfiniteCases(criteria);
  const items = query.data?.pages.flatMap((p) => p.content) ?? [];
  const onPress = useCallback((c: CaseSummary) => openCase(c.id), []);
  const renderItem = useCallback(
    ({ item }: { item: CaseSummary }) => <CaseCard item={item} onPress={onPress} />,
    [onPress],
  );
  const error = query.error ? normalizeError(query.error) : null;
  return (
    <FlatList
      data={items}
      keyExtractor={(c) => c.id}
      renderItem={renderItem}
      ListHeaderComponent={header}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      onEndReachedThreshold={0.5}
      onEndReached={() =>
        query.hasNextPage && !query.isFetchingNextPage && void query.fetchNextPage()
      }
      refreshing={query.isRefetching && !query.isFetchingNextPage}
      onRefresh={() => void query.refetch()}
      initialNumToRender={8}
      windowSize={7}
      removeClippedSubviews
      ListEmptyComponent={
        query.isPending ? (
          <LoadingState />
        ) : error ? (
          <ErrorState
            messageKey={error.messageKey}
            reference={error.correlationId}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <EmptyState title={t('cases.emptyTitle')} description={t('cases.emptyBody')} />
        )
      }
      ListFooterComponent={
        query.isFetchingNextPage ? (
          <View style={{ padding: spacing.lg }}>
            <ActivityIndicator />
          </View>
        ) : undefined
      }
      testID="case-list"
    />
  );
}
