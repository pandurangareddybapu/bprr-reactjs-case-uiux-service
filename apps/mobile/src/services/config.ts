/** Public, non-secret runtime configuration (inlined by Expo at build time). */
export const config = {
  apiMode: (process.env.EXPO_PUBLIC_API_MODE ?? 'mock') as 'mock' | 'http',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://mock.local/api/v1',
  oidcIssuer: process.env.EXPO_PUBLIC_OIDC_ISSUER || null,
  oidcClientId: process.env.EXPO_PUBLIC_OIDC_CLIENT_ID ?? 'case-management-mobile',
  offlineDrafts: process.env.EXPO_PUBLIC_OFFLINE_DRAFTS !== 'false',
  version: '0.1.0',
} as const;
