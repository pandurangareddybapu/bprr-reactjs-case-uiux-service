import type { CaseSummary, User } from '@cm/domain';
import { PERMISSIONS, type Permission } from './permissions';

type Principal = Pick<User, 'id' | 'roles' | 'permissions' | 'teams'> | null | undefined;

export function hasPermission(user: Principal, permission: Permission): boolean {
  return !!user?.permissions.includes(permission);
}

export function hasAllPermissions(user: Principal, permissions: readonly Permission[]): boolean {
  return permissions.every((p) => hasPermission(user, p));
}

export function hasAnyPermission(user: Principal, permissions: readonly Permission[]): boolean {
  return permissions.some((p) => hasPermission(user, p));
}

function inTeam(user: NonNullable<Principal>, teamId: string): boolean {
  return user.teams.some((t) => t.id === teamId);
}

/**
 * Resource-level policy for editing a case (UX only — the backend re-checks):
 *  - ADMIN: any case;
 *  - SUPERVISOR: cases of their teams;
 *  - AGENT: cases assigned to them, or unassigned cases in their teams.
 */
export function canEditCase(
  user: Principal,
  c: Pick<CaseSummary, 'assigneeId' | 'teamId' | 'status'>,
): boolean {
  if (!user || !hasPermission(user, PERMISSIONS.caseUpdate) || c.status === 'CLOSED') return false;
  if (user.roles.includes('ADMIN')) return true;
  if (user.roles.includes('SUPERVISOR') && inTeam(user, c.teamId)) return true;
  return c.assigneeId === user.id || (!c.assigneeId && inTeam(user, c.teamId));
}

export function canAssignCase(user: Principal, c: Pick<CaseSummary, 'teamId' | 'status'>): boolean {
  if (!user || !hasPermission(user, PERMISSIONS.caseAssign) || c.status === 'CLOSED') return false;
  return user.roles.includes('ADMIN') || inTeam(user, c.teamId);
}

/** Whether sensitive customer fields may be revealed (subject to backend masking). */
export function canViewSensitiveCustomerData(user: Principal): boolean {
  return hasPermission(user, PERMISSIONS.customerReadSensitive);
}
