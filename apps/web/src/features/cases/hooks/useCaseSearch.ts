import type { CaseSearchCriteria } from '@cm/domain';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { criteriaFromParams, paramsFromCriteria } from '../utils/criteria';

/**
 * Case search state lives in the URL (bookmarkable, shareable, back-button friendly),
 * per the architecture's state-ownership table — not in Redux.
 */
export function useCaseSearch() {
  const [params, setParams] = useSearchParams();
  const criteria = useMemo(() => criteriaFromParams(params), [params]);
  const update = useCallback(
    (
      patch: Partial<CaseSearchCriteria>,
      options: { resetPage?: boolean } = { resetPage: true },
    ) => {
      const next = { ...criteriaFromParams(params), ...patch };
      if (options.resetPage && patch.page === undefined) next.page = 0;
      setParams(paramsFromCriteria(next));
    },
    [params, setParams],
  );
  const reset = useCallback(() => setParams(new URLSearchParams()), [setParams]);
  return { criteria, update, reset, search: params.toString() };
}
