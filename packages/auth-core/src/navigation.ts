import { PERMISSIONS, type Permission } from './permissions';

/**
 * Shared navigation identifiers. Web (React Router) and mobile (Expo Router)
 * each map these to their own routes; they share ids, labels and permissions.
 */
export type NavItemId =
  | 'dashboard'
  | 'cases'
  | 'customers'
  | 'workQueue'
  | 'workflows'
  | 'assignments'
  | 'sla'
  | 'documents'
  | 'notifications'
  | 'administration'
  | 'settings';

export interface NavItemDefinition {
  id: NavItemId;
  /** Message key in @cm/localization. */
  labelKey: `nav.${NavItemId}`;
  permission?: Permission;
  /** Navigation group used by the web sidebar. */
  group: 'work' | 'monitor' | 'system';
}

export const NAV_ITEMS: readonly NavItemDefinition[] = [
  {
    id: 'dashboard',
    labelKey: 'nav.dashboard',
    permission: PERMISSIONS.dashboardRead,
    group: 'work',
  },
  { id: 'workQueue', labelKey: 'nav.workQueue', permission: PERMISSIONS.taskRead, group: 'work' },
  { id: 'cases', labelKey: 'nav.cases', permission: PERMISSIONS.caseRead, group: 'work' },
  {
    id: 'customers',
    labelKey: 'nav.customers',
    permission: PERMISSIONS.customerRead,
    group: 'work',
  },
  {
    id: 'documents',
    labelKey: 'nav.documents',
    permission: PERMISSIONS.documentDownload,
    group: 'work',
  },
  { id: 'sla', labelKey: 'nav.sla', permission: PERMISSIONS.slaRead, group: 'monitor' },
  {
    id: 'assignments',
    labelKey: 'nav.assignments',
    permission: PERMISSIONS.assignmentRead,
    group: 'monitor',
  },
  {
    id: 'workflows',
    labelKey: 'nav.workflows',
    permission: PERMISSIONS.workflowRead,
    group: 'monitor',
  },
  { id: 'notifications', labelKey: 'nav.notifications', group: 'system' },
  {
    id: 'administration',
    labelKey: 'nav.administration',
    permission: PERMISSIONS.adminAccess,
    group: 'system',
  },
  { id: 'settings', labelKey: 'nav.settings', group: 'system' },
];

export function visibleNavItems(permissions: readonly string[]): NavItemDefinition[] {
  return NAV_ITEMS.filter((item) => !item.permission || permissions.includes(item.permission));
}
