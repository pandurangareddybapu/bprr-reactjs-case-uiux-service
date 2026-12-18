import type { NavItemId } from '@cm/auth-core';
import { router } from 'expo-router';

/** Shared nav ids → Expo Router paths (web maps the same ids to React Router URLs). */
export const TAB_ROUTES = {
  dashboard: '/dashboard',
  workQueue: '/work-queue',
  search: '/search',
  notifications: '/notifications',
  profile: '/profile',
} as const satisfies Partial<Record<NavItemId | 'search' | 'profile', string>>;

export const openCase = (id: string) => router.push({ pathname: '/cases/[id]', params: { id } });
export const openCustomer = (id: string) =>
  router.push({ pathname: '/customers/[id]', params: { id } });
