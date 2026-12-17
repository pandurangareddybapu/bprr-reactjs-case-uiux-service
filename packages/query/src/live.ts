import { queryKeys, type LiveEvent, type LiveUpdates } from '@cm/api-client';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

/** Maps a server event to the minimal set of cached queries to refresh. */
export function invalidateForEvent(qc: QueryClient, event: LiveEvent) {
  switch (event.type) {
    case 'case.updated':
      void qc.invalidateQueries({ queryKey: queryKeys.cases.detail(event.caseId) });
      void qc.invalidateQueries({ queryKey: queryKeys.cases.lists() });
      break;
    case 'case.created':
      void qc.invalidateQueries({ queryKey: queryKeys.cases.lists() });
      void qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      break;
    case 'notification.created':
      void qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
      break;
    case 'task.updated':
      void qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
      break;
  }
}

/** Subscribes to live updates for the lifetime of the component. */
export function useLiveInvalidation(live: LiveUpdates | null | undefined) {
  const qc = useQueryClient();
  useEffect(
    () => (live ? live.subscribe((e) => invalidateForEvent(qc, e)) : undefined),
    [live, qc],
  );
}
