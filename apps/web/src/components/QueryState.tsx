import { normalizeError } from '@cm/api-client';
import { ErrorState, LoadingState } from '@cm/ui-web';
import type { ReactNode } from 'react';

/** Standard loading / error rendering for a TanStack query result. */
export function QueryState<T>({
  query,
  children,
  loading,
}: {
  query: { data: T | undefined; isPending: boolean; error: unknown; refetch: () => unknown };
  children: (data: T) => ReactNode;
  loading?: ReactNode;
}) {
  if (query.isPending) return <>{loading ?? <LoadingState />}</>;
  if (query.error || query.data === undefined) {
    const e = normalizeError(query.error);
    return (
      <ErrorState
        messageKey={e.messageKey}
        reference={e.correlationId}
        onRetry={() => void query.refetch()}
      />
    );
  }
  return <>{children(query.data)}</>;
}
