import { spacing } from '@cm/design-tokens';
import type { AppNotification } from '@cm/domain';
import { useFormat, useT } from '@cm/localization/react';
import { useMarkNotificationRead, useNotifications } from '@cm/query';
import { EmptyState, ListRow, LoadingState, useTokens } from '@cm/ui-native';
import { FlatList, View } from 'react-native';
import { Button } from 'react-native-paper';
import { openCase } from '../../navigation/routes';

export function NotificationsScreen() {
  const t = useT();
  const f = useFormat();
  const tokens = useTokens();
  const query = useNotifications();
  const mark = useMarkNotificationRead();
  const unread = query.data?.filter((n) => !n.read).length ?? 0;
  return (
    <FlatList<AppNotification>
      data={query.data ?? []}
      keyExtractor={(n) => n.id}
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
      ListHeaderComponent={
        <View style={{ padding: spacing.sm, alignItems: 'flex-end' }}>
          <Button disabled={!unread} onPress={() => mark.mutate(undefined)}>
            {t('notifications.markAllRead')}
          </Button>
        </View>
      }
      renderItem={({ item }) => (
        <View style={{ backgroundColor: item.read ? undefined : tokens.colors.primaryContainer }}>
          <ListRow
            title={item.title}
            subtitle={`${item.body} · ${f.relative(item.createdAt)}`}
            accessibilityLabel={`${item.read ? '' : `${t('notifications.unread', { count: 1 })}. `}${item.title}`}
            onPress={() => {
              if (!item.read) mark.mutate(item.id);
              if (item.caseId) openCase(item.caseId);
            }}
          />
        </View>
      )}
      ListEmptyComponent={
        query.isPending ? (
          <LoadingState />
        ) : (
          <EmptyState
            title={t('notifications.emptyTitle')}
            description={t('notifications.emptyBody')}
            icon="notifications"
          />
        )
      }
    />
  );
}
