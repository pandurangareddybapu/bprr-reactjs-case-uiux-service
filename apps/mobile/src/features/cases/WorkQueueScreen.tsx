import { spacing } from '@cm/design-tokens';
import { sortTasksByUrgency, type Task } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useMyTasks, useUpdateTask } from '@cm/query';
import { EmptyState, LoadingState, TaskCard } from '@cm/ui-native';
import { useCallback, useMemo } from 'react';
import { FlatList } from 'react-native';
import { Button } from 'react-native-paper';
import { openCase } from '../../navigation/routes';

export function WorkQueueScreen() {
  const t = useT();
  const tasks = useMyTasks(['OPEN', 'IN_PROGRESS']);
  const update = useUpdateTask();
  const data = useMemo(() => sortTasksByUrgency(tasks.data ?? []), [tasks.data]);
  const onPress = useCallback((task: Task) => openCase(task.caseId), []);
  return (
    <FlatList
      data={data}
      keyExtractor={(x) => x.id}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      refreshing={tasks.isRefetching}
      onRefresh={() => void tasks.refetch()}
      renderItem={({ item }) => (
        <TaskCard
          task={item}
          onPress={onPress}
          action={
            <Button
              compact
              mode="text"
              onPress={() =>
                update.mutate({
                  id: item.id,
                  status: item.status === 'OPEN' ? 'IN_PROGRESS' : 'DONE',
                })
              }
            >
              {item.status === 'OPEN' ? t('workQueue.start') : t('workQueue.markDone')}
            </Button>
          }
        />
      )}
      ListEmptyComponent={
        tasks.isPending ? (
          <LoadingState />
        ) : (
          <EmptyState title={t('workQueue.emptyTitle')} description={t('workQueue.emptyBody')} />
        )
      }
    />
  );
}
