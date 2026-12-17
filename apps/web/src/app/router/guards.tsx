import type { Permission } from '@cm/auth-core';
import { LoadingState } from '@cm/ui-web';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Forbidden } from '../../components/Forbidden';
import { useAuth } from '../providers/AuthProvider';
import { paths } from './paths';

/** Redirects anonymous users to sign-in, preserving the intended destination. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'unknown') return <LoadingState />;
  if (status === 'unauthenticated') {
    return (
      <Navigate
        to={`${paths.login}?returnTo=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }
  return <>{children}</>;
}

/** Permission-aware route guard (UX only; the API enforces authorisation). */
export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const { can, user } = useAuth();
  if (!user) return <LoadingState />;
  return can(permission) ? <>{children}</> : <Forbidden />;
}
