import { STORAGE_KEYS } from '@cm/auth-core';
import { secureStorage } from '../platform/secureStorage';

export interface StoredTokens {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  /** Epoch ms. */
  expiresAt: number;
}

/** Tokens live only in OS secure storage, with an in-memory copy for the running app. */
let cache: StoredTokens | null | undefined;

export const tokenStore = {
  async get(): Promise<StoredTokens | null> {
    if (cache !== undefined) return cache;
    const raw = await secureStorage.getItem(STORAGE_KEYS.accessToken);
    cache = raw ? (JSON.parse(raw) as StoredTokens) : null;
    return cache;
  },
  async set(tokens: StoredTokens) {
    cache = tokens;
    await secureStorage.setItem(STORAGE_KEYS.accessToken, JSON.stringify(tokens));
  },
  async clear() {
    cache = null;
    await secureStorage.deleteItem(STORAGE_KEYS.accessToken);
  },
};
