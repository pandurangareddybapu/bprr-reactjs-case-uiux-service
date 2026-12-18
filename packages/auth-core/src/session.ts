import type { User } from '@cm/domain';

export interface Session {
  user: User;
  /** ISO timestamp when the server session / access token expires. */
  expiresAt: string;
}

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated' | 'expired';

export interface SignInOptions {
  /** Only used by the development identity provider; OIDC flows ignore them. */
  username?: string;
  password?: string;
  /** Where to return after sign-in (web). */
  returnTo?: string;
}

/**
 * Platform adapter contract. Web implements it with a BFF/cookie session,
 * mobile with system-browser OIDC + PKCE and OS secure storage.
 */
export interface AuthAdapter {
  readonly kind: 'bff' | 'oidc-native' | 'mock';
  /** Restores an existing session (cookie or secure storage). */
  restore(): Promise<Session | null>;
  signIn(options?: SignInOptions): Promise<Session>;
  signOut(): Promise<void>;
  /** Bearer token for native transports; web/BFF returns null (cookie auth). */
  getAccessToken(): Promise<string | null>;
  /** Attempts silent renewal. Returns null when the user must sign in again. */
  refresh(): Promise<Session | null>;
}

/** Secure key/value storage abstraction (Expo SecureStore, in-memory on web). */
export interface SecureStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  deleteItem(key: string): Promise<void>;
}

/** In-memory storage: the web default — tokens never touch localStorage. */
export function createMemoryStorage(): SecureStorage {
  const map = new Map<string, string>();
  return {
    getItem: async (k) => map.get(k) ?? null,
    setItem: async (k, v) => void map.set(k, v),
    deleteItem: async (k) => void map.delete(k),
  };
}

export const SESSION_EXPIRY_SKEW_MS = 30_000;

export function isSessionExpired(
  session: Pick<Session, 'expiresAt'>,
  now = Date.now(),
  skewMs = SESSION_EXPIRY_SKEW_MS,
): boolean {
  return new Date(session.expiresAt).getTime() - skewMs <= now;
}

export const STORAGE_KEYS = {
  accessToken: 'cm.auth.accessToken',
  refreshToken: 'cm.auth.refreshToken',
  session: 'cm.auth.session',
} as const;
