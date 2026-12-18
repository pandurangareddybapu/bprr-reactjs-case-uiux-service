import type { CaseSearchCriteria } from '@cm/domain';
import type { CustomerSearchCriteria } from '../endpoints';

/**
 * Hierarchical query keys. Invalidating a prefix (e.g. `queryKeys.cases.all`)
 * refreshes every dependent query — the single place cache shape is defined.
 */
export const queryKeys = {
  session: { me: ['session', 'me'] as const },
  cases: {
    all: ['cases'] as const,
    lists: () => ['cases', 'list'] as const,
    list: (criteria: Partial<CaseSearchCriteria>) => ['cases', 'list', criteria] as const,
    detail: (id: string) => ['cases', 'detail', id] as const,
    activities: (id: string) => ['cases', 'detail', id, 'activities'] as const,
    documents: (id: string) => ['cases', 'detail', id, 'documents'] as const,
  },
  documents: {
    all: ['documents'] as const,
    list: (c: { q?: string; page: number; size: number }) => ['documents', 'list', c] as const,
  },
  customers: {
    all: ['customers'] as const,
    list: (criteria: CustomerSearchCriteria) => ['customers', 'list', criteria] as const,
    detail: (id: string) => ['customers', 'detail', id] as const,
  },
  tasks: {
    all: ['tasks'] as const,
    mine: (status?: readonly string[]) => ['tasks', 'mine', status ?? []] as const,
  },
  notifications: { all: ['notifications'] as const },
  dashboard: {
    all: ['dashboard'] as const,
    summary: (teamId?: string) => ['dashboard', 'summary', teamId ?? 'all'] as const,
  },
  directory: {
    users: (teamId?: string) => ['directory', 'users', teamId ?? 'all'] as const,
    teams: ['directory', 'teams'] as const,
  },
} as const;
