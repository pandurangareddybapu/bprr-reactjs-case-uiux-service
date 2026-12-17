import {
  createApi,
  createLiveEmitter,
  createNativeTransport,
  type CaseManagementApi,
  type FetchLike,
  type LiveUpdates,
} from '@cm/api-client';
import type { AuthAdapter } from '@cm/auth-core';
import type * as MockModule from './mockBackend';
import { createMockAuthAdapter, createOidcAuthAdapter } from './auth';
import { config } from './config';

export interface MobileServices {
  api: CaseManagementApi;
  auth: AuthAdapter;
  live: LiveUpdates;
}

/**
 * Builds the native transport (bearer token from SecureStore, one refresh-and-retry
 * on 401). In mock mode requests are answered in-process by the same MSW handlers
 * used on web; Expo inlines EXPO_PUBLIC_API_MODE so production bundles drop the mock.
 */
export function createMobileServices(): MobileServices {
  let fetchImpl: FetchLike | undefined;
  let live: LiveUpdates = createLiveEmitter();
  if (process.env.EXPO_PUBLIC_API_MODE !== 'http') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mock = require('./mockBackend') as typeof MockModule;
    const m = mock.createMockServices();
    fetchImpl = m.fetch;
    live = m.live;
  }
  // The adapter and the transport reference each other; the holder breaks the cycle.
  const holder: { auth?: AuthAdapter } = {};
  const api = createApi(
    createNativeTransport({
      baseUrl: config.apiBaseUrl,
      fetch: fetchImpl,
      timeoutMs: 20_000,
      defaultHeaders: { 'X-Client-Platform': 'native' },
      getAccessToken: () => holder.auth!.getAccessToken(),
      onUnauthorized: async () => !!(await holder.auth!.refresh()),
    }),
  );
  const auth =
    config.apiMode === 'http' && config.oidcIssuer
      ? createOidcAuthAdapter(() => api)
      : createMockAuthAdapter(() => api);
  holder.auth = auth;
  return { api, auth, live };
}
