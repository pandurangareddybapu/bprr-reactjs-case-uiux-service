// @vitest-environment jsdom
import { createApi, createHttpTransport, queryKeys } from '@cm/api-client';
import { createHandlers, createMockBackend } from '@cm/testing';
import { renderHook, waitFor } from '@testing-library/react';
import { setupServer } from 'msw/node';
import type { ReactNode } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  ApiProvider,
  createQueryClient,
  invalidateForEvent,
  QueryClientProvider,
  useCases,
  useTransitionCase,
} from '../src';

const backend = createMockBackend();
const server = setupServer(...createHandlers(backend));
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());

const api = createApi(createHttpTransport({ baseUrl: 'http://localhost/api/v1' }));

function setup(onUnauthorized = vi.fn()) {
  const client = createQueryClient({ onUnauthorized });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ApiProvider api={api}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </ApiProvider>
  );
  return { client, wrapper, onUnauthorized };
}

describe('query layer', () => {
  it('reports 401s once to the app and does not retry them', async () => {
    const { wrapper, onUnauthorized } = setup();
    const { result } = renderHook(() => useCases({ page: 0, size: 5 }), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(onUnauthorized).toHaveBeenCalled();
    expect(result.current.failureCount).toBe(1);
  });

  it('loads cases and invalidates lists after a mutation', async () => {
    await api.session.create({ username: 'admin', password: 'x' });
    const { wrapper, client } = setup();
    const criteria = { page: 0, size: 5, status: ['NEW' as const] };
    const { result } = renderHook(
      () => ({
        list: useCases(criteria),
        transition: useTransitionCase(backend.data.cases.find((c) => c.status === 'NEW')!.id),
      }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.list.isSuccess).toBe(true));
    const before = result.current.list.data!.totalElements;
    const updated = await result.current.transition.mutateAsync({ targetStatus: 'IN_PROGRESS' });
    expect(client.getQueryData(queryKeys.cases.detail(updated.id))).toMatchObject({
      status: 'IN_PROGRESS',
    });
    await waitFor(() => expect(result.current.list.data!.totalElements).toBe(before - 1));
  });

  it('maps live events to targeted invalidations', () => {
    const { client } = setup();
    const spy = vi.spyOn(client, 'invalidateQueries');
    invalidateForEvent(client, { type: 'notification.created', notificationId: 'n1' });
    expect(spy).toHaveBeenCalledWith({ queryKey: queryKeys.notifications.all });
  });
});
