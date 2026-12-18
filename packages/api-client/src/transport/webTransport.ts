import { createHttpTransport, type HttpTransportConfig } from './httpTransport';
import type { Transport } from './types';

export const CSRF_COOKIE = 'XSRF-TOKEN';
export const CSRF_HEADER = 'X-XSRF-TOKEN';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export interface WebTransportConfig extends Omit<HttpTransportConfig, 'credentials' | 'decorate'> {
  /** Override CSRF lookup (tests). Defaults to Spring Security's XSRF-TOKEN cookie. */
  getCsrfToken?: () => string | null;
}

/**
 * Browser transport for the BFF pattern: the session lives in an HttpOnly,
 * Secure, SameSite cookie managed by the BFF, so no bearer token is ever
 * visible to JavaScript. Mutating requests carry the double-submit CSRF token.
 */
export function createWebTransport(config: WebTransportConfig): Transport {
  const getCsrf = config.getCsrfToken ?? (() => readCookie(CSRF_COOKIE));
  return createHttpTransport({
    ...config,
    credentials: 'include',
    decorate(req, headers) {
      headers.set('X-Requested-With', 'XMLHttpRequest');
      if (req.method !== 'GET') {
        const token = getCsrf();
        if (token) headers.set(CSRF_HEADER, token);
      }
    },
  });
}
