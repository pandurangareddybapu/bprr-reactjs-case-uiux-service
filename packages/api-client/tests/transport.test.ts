import { describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  createApi,
  createHttpTransport,
  createNativeTransport,
  createWebTransport,
  type FetchLike,
} from '../src';

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: {
      'content-type': status >= 400 ? 'application/problem+json' : 'application/json',
      ...headers,
    },
  });

describe('http transport', () => {
  it('builds URLs, sends correlation ids and parses JSON', async () => {
    const fetch = vi.fn<FetchLike>(async () => json(200, { ok: true }));
    const t = createHttpTransport({ baseUrl: 'https://api.test/api/v1/', fetch });
    const res = await t.request<{ ok: boolean }>({
      method: 'GET',
      path: '/cases',
      query: { status: ['NEW', 'ESCALATED'], q: '' },
    });
    expect(res.data.ok).toBe(true);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://api.test/api/v1/cases?status=NEW&status=ESCALATED');
    expect(new Headers(init.headers).get('X-Correlation-ID')).toMatch(/^cm-/);
  });

  it('normalises RFC 9457 problems into ApiError', async () => {
    const fetch: FetchLike = async () =>
      json(409, {
        title: 'Version conflict',
        status: 409,
        correlationId: 'srv-1',
        errors: [{ field: 'title', message: 'x' }],
      });
    const t = createHttpTransport({ baseUrl: '/api', fetch });
    const error = await t
      .request({ method: 'PATCH', path: '/cases/1', body: {} })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).kind).toBe('conflict');
    expect((error as ApiError).messageKey).toBe('errors.conflict');
    expect((error as ApiError).correlationId).toBe('srv-1');
    expect((error as ApiError).fieldErrors).toHaveLength(1);
  });

  it('maps network failures and timeouts', async () => {
    const offline = createHttpTransport({
      baseUrl: '/api',
      fetch: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    await expect(offline.request({ method: 'GET', path: '/x' })).rejects.toMatchObject({
      kind: 'network',
      retryable: true,
    });

    const slow = createHttpTransport({
      baseUrl: '/api',
      timeoutMs: 10,
      fetch: (_u, init) =>
        new Promise((_r, reject) =>
          init.signal?.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          ),
        ),
    });
    await expect(slow.request({ method: 'GET', path: '/x' })).rejects.toMatchObject({
      kind: 'timeout',
    });
  });

  it('refreshes once on 401 then retries', async () => {
    let calls = 0;
    const fetch: FetchLike = async () =>
      ++calls === 1 ? json(401, { title: 'expired', status: 401 }) : json(200, { ok: 1 });
    const onUnauthorized = vi.fn(async () => true);
    const t = createHttpTransport({ baseUrl: '/api', fetch, onUnauthorized });
    await expect(t.request({ method: 'GET', path: '/me' })).resolves.toMatchObject({
      data: { ok: 1 },
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('surfaces unauthorized when refresh fails', async () => {
    const t = createHttpTransport({
      baseUrl: '/api',
      fetch: async () => json(401, { title: 'expired', status: 401 }),
      onUnauthorized: async () => false,
    });
    await expect(t.request({ method: 'GET', path: '/me' })).rejects.toMatchObject({
      kind: 'unauthorized',
    });
  });
});

describe('platform transports', () => {
  it('web: cookie credentials + CSRF on mutations, no bearer', async () => {
    const fetch = vi.fn<FetchLike>(async () => json(200, {}));
    const t = createWebTransport({ baseUrl: '/api', fetch, getCsrfToken: () => 'csrf-1' });
    await t.request({ method: 'POST', path: '/x', body: {} });
    await t.request({ method: 'GET', path: '/x' });
    const [post, get] = fetch.mock.calls.map(([, init]) => init);
    expect(post!.credentials).toBe('include');
    expect(new Headers(post!.headers).get('X-XSRF-TOKEN')).toBe('csrf-1');
    expect(new Headers(get!.headers).get('X-XSRF-TOKEN')).toBeNull();
    expect(new Headers(post!.headers).get('Authorization')).toBeNull();
  });

  it('native: bearer token, no cookies', async () => {
    const fetch = vi.fn<FetchLike>(async () => json(200, {}));
    const t = createNativeTransport({ baseUrl: '/api', fetch, getAccessToken: async () => 'tok' });
    await t.request({ method: 'GET', path: '/x' });
    const init = fetch.mock.calls[0]![1];
    expect(init.credentials).toBe('omit');
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer tok');
  });
});

describe('endpoints', () => {
  it('validates critical responses at the boundary', async () => {
    const api = createApi(
      createHttpTransport({ baseUrl: '/api', fetch: async () => json(200, { id: 42 }) }),
    );
    await expect(api.session.me()).rejects.toMatchObject({ kind: 'server' });
  });

  it('serialises case criteria including sort', async () => {
    const fetch = vi.fn<FetchLike>(async () =>
      json(200, { content: [], page: 0, size: 25, totalElements: 0, totalPages: 0 }),
    );
    const api = createApi(createHttpTransport({ baseUrl: '/api', fetch }));
    await api.cases.search({
      page: 1,
      size: 25,
      priority: ['HIGH'],
      sort: { field: 'dueAt', direction: 'asc' },
    });
    expect(fetch.mock.calls[0]![0]).toBe(
      '/api/cases?priority=HIGH&page=1&size=25&sort=dueAt%2Casc',
    );
  });
});
