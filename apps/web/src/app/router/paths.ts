import type { NavItemId } from '@cm/auth-core';

/** Web URL for each shared navigation id (mobile maps the same ids to Expo Router routes). */
export const NAV_PATHS: Record<NavItemId, string> = {
  dashboard: '/dashboard',
  workQueue: '/work-queue',
  cases: '/cases',
  customers: '/customers',
  documents: '/documents',
  sla: '/sla',
  assignments: '/assignments',
  workflows: '/workflows',
  notifications: '/notifications',
  administration: '/administration',
  settings: '/settings',
};

export const paths = {
  ...NAV_PATHS,
  login: '/login',
  newCase: '/cases/new',
  case: (id: string) => `/cases/${encodeURIComponent(id)}`,
  customer: (id: string) => `/customers/${encodeURIComponent(id)}`,
};

export function navIdForPath(pathname: string): NavItemId | undefined {
  const entry = Object.entries(NAV_PATHS).find(
    ([, p]) => pathname === p || pathname.startsWith(`${p}/`),
  );
  return entry?.[0] as NavItemId | undefined;
}
