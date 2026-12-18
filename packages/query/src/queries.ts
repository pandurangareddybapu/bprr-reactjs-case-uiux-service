import { queryKeys, type CaseManagementApi, type CustomerSearchCriteria } from '@cm/api-client';
import type { CaseSearchCriteria, TaskStatus } from '@cm/domain';
import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import { STALE_TIMES } from './client';
import { useApi } from './context';

/**
 * Query option factories (platform-neutral). Usable with useQuery, prefetchQuery,
 * route loaders or `ensureQueryData` on either platform.
 */
export const caseQueries = {
  list: (api: CaseManagementApi, criteria: CaseSearchCriteria) =>
    queryOptions({
      queryKey: queryKeys.cases.list(criteria),
      queryFn: ({ signal }) => api.cases.search(criteria, signal),
      placeholderData: keepPreviousData,
    }),
  detail: (api: CaseManagementApi, id: string) =>
    queryOptions({
      queryKey: queryKeys.cases.detail(id),
      queryFn: ({ signal }) => api.cases.get(id, signal),
      staleTime: STALE_TIMES.detail,
    }),
  activities: (api: CaseManagementApi, id: string) =>
    queryOptions({
      queryKey: queryKeys.cases.activities(id),
      queryFn: ({ signal }) => api.cases.activities(id, signal),
    }),
  documents: (api: CaseManagementApi, id: string) =>
    queryOptions({
      queryKey: queryKeys.cases.documents(id),
      queryFn: ({ signal }) => api.cases.documents(id, signal),
    }),
};

export const customerQueries = {
  list: (api: CaseManagementApi, criteria: CustomerSearchCriteria) =>
    queryOptions({
      queryKey: queryKeys.customers.list(criteria),
      queryFn: ({ signal }) => api.customers.search(criteria, signal),
      placeholderData: keepPreviousData,
    }),
  detail: (api: CaseManagementApi, id: string) =>
    queryOptions({
      queryKey: queryKeys.customers.detail(id),
      queryFn: ({ signal }) => api.customers.get(id, signal),
    }),
};

export function useCurrentUserQuery(enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.session.me,
    queryFn: ({ signal }) => api.session.me(signal),
    enabled,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

export function useCases(criteria: CaseSearchCriteria) {
  return useQuery(caseQueries.list(useApi(), criteria));
}

export function useCase(id: string | undefined) {
  const api = useApi();
  return useQuery({ ...caseQueries.detail(api, id ?? ''), enabled: Boolean(id) });
}

export function useCaseActivities(id: string | undefined) {
  const api = useApi();
  return useQuery({ ...caseQueries.activities(api, id ?? ''), enabled: Boolean(id) });
}

export function useCaseDocuments(id: string | undefined) {
  const api = useApi();
  return useQuery({ ...caseQueries.documents(api, id ?? ''), enabled: Boolean(id) });
}

export function useDocuments(criteria: { q?: string; page: number; size: number }) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.documents.list(criteria),
    queryFn: ({ signal }) => api.documents.search(criteria, signal),
    placeholderData: keepPreviousData,
  });
}

export function useCustomers(criteria: CustomerSearchCriteria, enabled = true) {
  const api = useApi();
  return useQuery({ ...customerQueries.list(api, criteria), enabled });
}

export function useCustomer(id: string | undefined) {
  const api = useApi();
  return useQuery({ ...customerQueries.detail(api, id ?? ''), enabled: Boolean(id) });
}

export function useMyTasks(status?: TaskStatus[]) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.tasks.mine(status),
    queryFn: ({ signal }) => api.tasks.mine(status, signal),
  });
}

export function useNotifications(options: { refetchIntervalMs?: number } = {}) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: ({ signal }) => api.notifications.list(signal),
    // Deliberate, slow fallback polling; live events invalidate sooner.
    refetchInterval: options.refetchIntervalMs ?? 120_000,
  });
}

export function useDashboardSummary(teamId?: string) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.dashboard.summary(teamId),
    queryFn: ({ signal }) => api.dashboard.summary(teamId, signal),
    staleTime: STALE_TIMES.dashboard,
  });
}

export function useUsers(teamId?: string) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.directory.users(teamId),
    queryFn: ({ signal }) => api.directory.users(teamId, signal),
    staleTime: STALE_TIMES.reference,
  });
}

export function useTeams() {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.directory.teams,
    queryFn: ({ signal }) => api.directory.teams(signal),
    staleTime: STALE_TIMES.list,
  });
}
