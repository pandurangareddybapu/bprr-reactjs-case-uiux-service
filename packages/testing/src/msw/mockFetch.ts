import type { FetchLike } from '@cm/api-client';
import { getResponse, type HttpHandler } from 'msw';

/**
 * A `fetch` replacement that resolves requests against MSW handlers in-process,
 * with no service worker or interceptor. Used by the React Native demo build
 * and by tests that want a transport without global patching.
 */
export function createMockFetch(handlers: HttpHandler[], origin = 'http://mock.local'): FetchLike {
  return async (input, init) => {
    const url = /^https?:/.test(input) ? input : `${origin}${input}`;
    const request = new Request(url, init);
    const response = await getResponse(handlers, request);
    return (
      response ??
      new Response(JSON.stringify({ title: 'No mock handler', status: 404 }), {
        status: 404,
        headers: { 'content-type': 'application/problem+json' },
      })
    );
  };
}
