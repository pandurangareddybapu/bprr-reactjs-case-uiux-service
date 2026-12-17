import { sortTasksByUrgency, type Task } from '@cm/domain';
import { useT } from '@cm/localization/react';
import { useMyTasks, useUpdateTask } from '@cm/query';
import { EmptyState, PageHeader, SectionCard, TaskList } from '@cm/ui-web';
import { Tab, Tabs } from '@mui/material';
import { useMemo, useState } from 'react';
import { paths } from '../../../app/router/paths';
import { QueryState } from '../../../components/QueryState';
import { useApiErrorToast } from '../../../components/useApiErrorToast';

export function WorkQueuePage() {
  const t = useT();
  const [tab, setTab] = useState<'active' | 'done'>('active');
  const tasks = useMyTasks();
  const update = useUpdateTask();
  const showError = useApiErrorToast();
  const sorted = useMemo(() => sortTasksByUrgency(tasks.data ?? []), [tasks.data]);
  const visible = sorted.filter((x) =>
    tab === 'done' ? x.status === 'DONE' : x.status !== 'DONE',
  );
  const advance = (task: Task) =>
    update.mutate(
      { id: task.id, status: task.status === 'OPEN' ? 'IN_PROGRESS' : 'DONE' },
      { onError: showError },
    );
  return (
    <>
      <PageHeader
        title={t('workQueue.title')}
        subtitle={t('workQueue.subtitle')}
        documentTitle={`${t('workQueue.title')} · ${t('app.name')}`}
      />
      <SectionCard>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          aria-label={t('workQueue.title')}
          sx={{ mb: 3 }}
        >
          <Tab
            value="active"
            label={`${t('workQueue.taskStatus.OPEN')} / ${t('workQueue.taskStatus.IN_PROGRESS')} (${sorted.filter((x) => x.status !== 'DONE').length})`}
          />
          <Tab
            value="done"
            label={`${t('workQueue.taskStatus.DONE')} (${sorted.filter((x) => x.status === 'DONE').length})`}
          />
        </Tabs>
        <QueryState query={tasks}>
          {() =>
            visible.length ? (
              <TaskList
                tasks={visible}
                hrefFor={(x) => paths.case(x.caseId)}
                onAdvance={advance}
                busyId={update.isPending ? update.variables?.id : null}
              />
            ) : (
              <EmptyState
                title={t('workQueue.emptyTitle')}
                description={t('workQueue.emptyBody')}
              />
            )
          }
        </QueryState>
      </SectionCard>
    </>
  );
}
