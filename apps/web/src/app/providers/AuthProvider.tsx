import { queryKeys, type CaseManagementApi } from '@cm/api-client';
import { hasPermission, type Permission } from '@cm/auth-core';
import type { User } from '@cm/domain';
import { useApi, useCurrentUserQuery, useQueryClient } from '@cm/query';
import { selectAuthStatus, sessionActions, useAppDispatch, useAppSelector } from '@cm/state';
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { config } from '../bootstrap/config';

interface AuthContextValue {
  user: User | null;
  status: ReturnType<typeof selectAuthStatus>;
  signIn(credentials: { username: string; password: string }, returnTo?: string): Promise<void>;
  signOut(): Promise<void>;
  can(permission: Permission): boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Web authentication via the Backend-for-Frontend pattern. The BFF performs the
 * OIDC Authorization Code + PKCE flow and keeps tokens server-side; the browser
 * only holds an HttpOnly, Secure, SameSite session cookie. In mock/dev mode the
 * same contract is satisfied by POST /auth/session against the mock backend.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const api: CaseManagementApi = useApi();
  const qc = useQueryClient();
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const me = useCurrentUserQuery(status !== 'unauthenticated');

  useEffect(() => {
    if (me.isSuccess && status !== 'authenticated' && status !== 'expired')
      dispatch(sessionActions.authStatusChanged('authenticated'));
    if (me.isError && status === 'unknown')
      dispatch(sessionActions.authStatusChanged('unauthenticated'));
  }, [me.isSuccess, me.isError, status, dispatch]);

  const signIn = useCallback<AuthContextValue['signIn']>(
    async (credentials, returnTo) => {
      if (config.bffLoginUrl) {
        const target = new URL(config.bffLoginUrl, window.location.origin);
        if (returnTo) target.searchParams.set('returnTo', returnTo);
        window.location.assign(target.toString());
        return;
      }
      const session = await api.session.create(credentials);
      qc.clear(); // never show a previous user's cached data
      qc.setQueryData(queryKeys.session.me, session.user);
      dispatch(sessionActions.authStatusChanged('authenticated'));
    },
    [api, qc, dispatch],
  );

  const signOut = useCallback(async () => {
    try {
      if (config.bffLogoutUrl) {
        window.location.assign(config.bffLogoutUrl);
        return;
      }
      await api.session.destroy();
    } finally {
      qc.clear();
      dispatch(sessionActions.authStatusChanged('unauthenticated'));
    }
  }, [api, qc, dispatch]);

  const user = status === 'unauthenticated' ? null : (me.data ?? null);
  const value = useMemo<AuthContextValue>(
    () => ({ user, status, signIn, signOut, can: (p) => hasPermission(user, p) }),
    [user, status, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** Hides UI the user may not use. UX only — the backend enforces every permission. */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return useAuth().can(permission) ? <>{children}</> : <>{fallback}</>;
}
