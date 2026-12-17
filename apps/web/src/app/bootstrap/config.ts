/**
 * Environment configuration. Only non-secret values belong here — everything in
 * a frontend bundle is public. Secrets stay in the BFF / backend.
 */
export const config = {
  apiMode: (import.meta.env.VITE_API_MODE ?? 'mock') as 'mock' | 'http',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  liveEventsUrl: import.meta.env.VITE_LIVE_EVENTS_URL || null,
  bffLoginUrl: import.meta.env.VITE_BFF_LOGIN_URL || null,
  bffLogoutUrl: import.meta.env.VITE_BFF_LOGOUT_URL || null,
  version: import.meta.env.VITE_APP_VERSION ?? '0.1.0',
} as const;
