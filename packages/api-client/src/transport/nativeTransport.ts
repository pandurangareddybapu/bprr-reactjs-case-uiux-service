import { createHttpTransport, type HttpTransportConfig } from './httpTransport';
import type { Transport } from './types';

export interface NativeTransportConfig extends Omit<
  HttpTransportConfig,
  'credentials' | 'decorate'
> {
  /** Reads the current access token from OS secure storage (never AsyncStorage). */
  getAccessToken: () => Promise<string | null>;
}

/**
 * React Native transport: OIDC bearer token from secure storage, no cookies,
 * single refresh-and-retry on 401 via `onUnauthorized`.
 */
export function createNativeTransport(config: NativeTransportConfig): Transport {
  return createHttpTransport({
    ...config,
    credentials: 'omit',
    async decorate(_req, headers) {
      const token = await config.getAccessToken();
      if (token) headers.set('Authorization', `Bearer ${token}`);
    },
  });
}
