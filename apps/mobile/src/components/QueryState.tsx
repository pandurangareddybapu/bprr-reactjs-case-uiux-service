import { normalizeError } from '@cm/api-client';
import { ErrorState, LoadingState } from '@cm/ui-native';
import type { ReactNode } from 'react';

export function QueryState<T>({
  query,
  children,
}: {
  query: { data: T | undefined; isPending: boolean; error: unknown; refetch: () => unknown };
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <LoadingState />;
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
