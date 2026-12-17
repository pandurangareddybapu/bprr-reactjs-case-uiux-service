import { isApiError, normalizeError } from '@cm/api-client';
import { QueryClient } from '@tanstack/react-query';

export const STALE_TIMES = {
  /** Lists change often; keep short so filters feel live without hammering the API. */
  list: 30_000,
  detail: 30_000,
  dashboard: 60_000,
  /** Directory data (teams, users) rarely changes. */
  reference: 10 * 60_000,
} as const;

export interface QueryClientOptions {
  /** Called once for any 401 so the app can show the session-expired flow. */
  onUnauthorized?: () => void;
}

/**
 * QueryClient with conservative defaults: retry only transient failures,
 * never retry 4xx, and bounded cache lifetime (sensitive data should not
 * linger in memory longer than necessary).
 */
export function createQueryClient(options: QueryClientOptions = {}): QueryClient {
  const handle = (error: unknown) => {
    if (isApiError(error) && error.kind === 'unauthorized') options.onUnauthorized?.();
  };
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIMES.list,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) => failureCount < 2 && normalizeError(error).retryable,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
        refetchOnWindowFocus: true,
      },
      mutations: { retry: false },
    },
  });
  client.getQueryCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'error') handle(event.action.error);
  });
  client.getMutationCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'error') handle(event.action.error);
  });
  return client;
}
