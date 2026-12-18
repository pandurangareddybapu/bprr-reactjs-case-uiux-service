import type { CaseManagementApi } from '@cm/api-client';
import type { AuthAdapter, Session } from '@cm/auth-core';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { config } from './config';
import { tokenStore } from './tokenStore';

WebBrowser.maybeCompleteAuthSession();

const SKEW_MS = 30_000;

/**
 * Production adapter: OIDC Authorization Code + PKCE in the *system browser*
 * (ASWebAuthenticationSession / Custom Tabs), app-link redirect, tokens in
 * SecureStore, refresh-token rotation and revocation on sign-out.
 */
export function createOidcAuthAdapter(api: () => CaseManagementApi): AuthAdapter {
  const issuer = config.oidcIssuer!;
  const redirectUri = AuthSession.makeRedirectUri({
    scheme: 'casemanagement',
    path: 'auth/callback',
  });
  let discovery: AuthSession.DiscoveryDocument | null = null;
  const getDiscovery = async () => (discovery ??= await AuthSession.fetchDiscoveryAsync(issuer));

  const save = async (r: AuthSession.TokenResponse) => {
    await tokenStore.set({
      accessToken: r.accessToken,
      refreshToken: r.refreshToken,
      idToken: r.idToken,
      expiresAt: Date.now() + (r.expiresIn ?? 300) * 1000,
    });
  };
  const session = async (): Promise<Session> => {
    const tokens = await tokenStore.get();
    return {
      user: await api().session.me(),
      expiresAt: new Date(tokens?.expiresAt ?? Date.now()).toISOString(),
    };
  };

  const adapter: AuthAdapter = {
    kind: 'oidc-native',
    async restore() {
      const tokens = await tokenStore.get();
      if (!tokens) return null;
      if (tokens.expiresAt - SKEW_MS < Date.now() && !(await adapter.refresh())) return null;
      try {
        return await session();
      } catch {
        return null;
      }
    },
    async signIn() {
      const d = await getDiscovery();
      const request = new AuthSession.AuthRequest({
        clientId: config.oidcClientId,
        redirectUri,
        scopes: ['openid', 'profile', 'email', 'offline_access'],
        usePKCE: true,
      });
      const result = await request.promptAsync(d);
      if (result.type !== 'success') throw new Error('sign-in-cancelled');
      const tokens = await AuthSession.exchangeCodeAsync(
        {
          clientId: config.oidcClientId,
          code: result.params.code!,
          redirectUri,
          extraParams: { code_verifier: request.codeVerifier! },
        },
        d,
      );
      await save(tokens);
      return session();
    },
    async signOut() {
      const tokens = await tokenStore.get();
      await tokenStore.clear();
      try {
        const d = await getDiscovery();
        if (tokens?.refreshToken && d.revocationEndpoint)
          await AuthSession.revokeAsync(
            { clientId: config.oidcClientId, token: tokens.refreshToken },
            d,
          );
      } catch {
        /* revocation is best-effort; local credentials are already cleared */
      }
    },
    async getAccessToken() {
      const tokens = await tokenStore.get();
      if (!tokens) return null;
      if (tokens.expiresAt - SKEW_MS < Date.now())
        return (await adapter.refresh()) ? ((await tokenStore.get())?.accessToken ?? null) : null;
      return tokens.accessToken;
    },
    async refresh() {
      const tokens = await tokenStore.get();
      if (!tokens?.refreshToken) return null;
      try {
        const next = await AuthSession.refreshAsync(
          { clientId: config.oidcClientId, refreshToken: tokens.refreshToken },
          await getDiscovery(),
        );
        // Rotation: the IdP may return a new refresh token; keep the old one only if it did not.
        await save({
          ...next,
          refreshToken: next.refreshToken ?? tokens.refreshToken,
        } as AuthSession.TokenResponse);
        return await session();
      } catch {
        await tokenStore.clear();
        return null;
      }
    },
  };
  return adapter;
}

/** Development adapter for the mock backend (same contract, no identity provider). */
export function createMockAuthAdapter(api: () => CaseManagementApi): AuthAdapter {
  return {
    kind: 'mock',
    async restore() {
      const tokens = await tokenStore.get();
      if (!tokens || tokens.expiresAt < Date.now()) return null;
      try {
        return {
          user: await api().session.me(),
          expiresAt: new Date(tokens.expiresAt).toISOString(),
        };
      } catch {
        return null;
      }
    },
    async signIn(options) {
      const s = await api().session.create({
        username: options?.username ?? '',
        password: options?.password ?? '',
      });
      await tokenStore.set({
        accessToken: s.accessToken!,
        expiresAt: new Date(s.expiresAt).getTime(),
      });
      return { user: s.user, expiresAt: s.expiresAt };
    },
    async signOut() {
      await tokenStore.clear();
    },
    getAccessToken: async () => (await tokenStore.get())?.accessToken ?? null,
    refresh: async () => null,
  };
}
