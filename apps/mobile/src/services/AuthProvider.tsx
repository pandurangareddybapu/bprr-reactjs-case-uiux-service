import { queryKeys } from '@cm/api-client';
import { hasPermission, type AuthAdapter, type Permission } from '@cm/auth-core';
import type { User } from '@cm/domain';
import { useCurrentUserQuery, useQueryClient } from '@cm/query';
import { selectAuthStatus, sessionActions, useAppDispatch, useAppSelector } from '@cm/state';
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { commentDrafts } from './drafts';

interface AuthValue {
  user: User | null;
  status: ReturnType<typeof selectAuthStatus>;
  adapter: AuthAdapter;
  signIn(credentials?: { username: string; password: string }): Promise<void>;
  signOut(): Promise<void>;
  can(permission: Permission): boolean;
}

const Ctx = createContext<AuthValue | null>(null);

export function MobileAuthProvider({
  adapter,
  children,
}: {
  adapter: AuthAdapter;
  children: ReactNode;
}) {
  const qc = useQueryClient();
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const me = useCurrentUserQuery(status === 'authenticated');

  useEffect(() => {
    if (status !== 'unknown') return;
    void adapter.restore().then((session) => {
      if (session) qc.setQueryData(queryKeys.session.me, session.user);
      dispatch(sessionActions.authStatusChanged(session ? 'authenticated' : 'unauthenticated'));
    });
  }, [adapter, qc, dispatch, status]);

  const signIn = useCallback<AuthValue['signIn']>(
    async (credentials) => {
      const session = await adapter.signIn(credentials);
      qc.clear();
      qc.setQueryData(queryKeys.session.me, session.user);
      dispatch(sessionActions.authStatusChanged('authenticated'));
    },
    [adapter, qc, dispatch],
  );

  const signOut = useCallback(async () => {
    await adapter.signOut();
    await commentDrafts.clearAll(); // clear sensitive local data on logout
    qc.clear();
    dispatch(sessionActions.lockChanged(false));
    dispatch(sessionActions.authStatusChanged('unauthenticated'));
  }, [adapter, qc, dispatch]);

  const user = status === 'authenticated' ? (me.data ?? null) : null;
  const value = useMemo<AuthValue>(
    () => ({ user, status, adapter, signIn, signOut, can: (p) => hasPermission(user, p) }),
    [user, status, adapter, signIn, signOut],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside <MobileAuthProvider>');
  return ctx;
}
