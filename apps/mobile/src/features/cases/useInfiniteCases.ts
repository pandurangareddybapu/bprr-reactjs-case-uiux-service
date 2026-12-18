import { queryKeys } from '@cm/api-client';
import type { CaseSearchCriteria } from '@cm/domain';
import { useApi } from '@cm/query';
import { useInfiniteQuery } from '@tanstack/react-query';

/** Mobile list paging: same server-side contract as the web grid, loaded page by page. */
export function useInfiniteCases(criteria: Omit<CaseSearchCriteria, 'page'>) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: [...queryKeys.cases.lists(), 'infinite', criteria] as const,
    queryFn: ({ pageParam, signal }) => api.cases.search({ ...criteria, page: pageParam }, signal),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
  });
}
