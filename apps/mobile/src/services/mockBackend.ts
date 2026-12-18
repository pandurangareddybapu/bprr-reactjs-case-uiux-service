import { createHandlers, createMockBackend, createMockFetch } from '@cm/testing';

/** In-process mock backend for demos and Maestro E2E runs (EXPO_PUBLIC_API_MODE=mock). */
export function createMockServices() {
  const backend = createMockBackend();
  return {
    fetch: createMockFetch(createHandlers(backend, { latencyMs: 200 })),
    live: backend.live,
  };
}
