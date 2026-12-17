import { createHandlers, createMockBackend, type MockSessionStore } from '@cm/testing';
import { setupWorker } from 'msw/browser';

/**
 * Mock backend for local development and demos (VITE_API_MODE=mock). Loaded via
 * dynamic import, so it is a separate chunk that real deployments never fetch.
 */
export async function startMockApi() {
  // Emulates the BFF's HttpOnly session cookie surviving a reload (mock only —
  // the real app never stores credentials in web storage).
  const sessionStore: MockSessionStore = {
    load: () => sessionStorage.getItem('cm.mock.session'),
    save: (id) =>
      id
        ? sessionStorage.setItem('cm.mock.session', id)
        : sessionStorage.removeItem('cm.mock.session'),
  };
  const backend = createMockBackend({ sessionStore });
  const worker = setupWorker(...createHandlers(backend, { latencyMs: 250 }));
  await worker.start({
    onUnhandledRequest: 'bypass',
    quiet: true,
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  });
  return backend;
}
