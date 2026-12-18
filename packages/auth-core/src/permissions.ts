import type { Role } from '@cm/domain';

export const PERMISSIONS = {
  dashboardRead: 'dashboard:read',
  caseRead: 'case:read',
  caseCreate: 'case:create',
  caseUpdate: 'case:update',
  caseTransition: 'case:transition',
  caseAssign: 'case:assign',
  caseBulk: 'case:bulk',
  caseExport: 'case:export',
  caseComment: 'case:comment',
  customerRead: 'customer:read',
  customerReadSensitive: 'customer:read-sensitive',
  documentUpload: 'document:upload',
  documentDownload: 'document:download',
  taskRead: 'task:read',
  slaRead: 'sla:read',
  workflowRead: 'workflow:read',
  assignmentRead: 'assignment:read',
  adminAccess: 'admin:access',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const P = PERMISSIONS;
const AGENT: Permission[] = [
  P.dashboardRead,
  P.caseRead,
  P.caseCreate,
  P.caseUpdate,
  P.caseTransition,
  P.caseComment,
  P.customerRead,
  P.documentUpload,
  P.documentDownload,
  P.taskRead,
  P.slaRead,
  P.workflowRead,
];

/**
 * Reference role → permission mapping, mirrored from the backend policy for
 * documentation, tests and the mock backend. At runtime the UI uses the
 * *effective* permissions the backend returns in `/me`.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  AGENT,
  SUPERVISOR: [
    ...AGENT,
    P.caseAssign,
    P.caseBulk,
    P.caseExport,
    P.customerReadSensitive,
    P.assignmentRead,
  ],
  AUDITOR: [
    P.dashboardRead,
    P.caseRead,
    P.customerRead,
    P.documentDownload,
    P.slaRead,
    P.workflowRead,
    P.caseExport,
  ],
  ADMIN: Object.values(P),
};

export function permissionsForRoles(roles: readonly Role[]): Permission[] {
  return [...new Set(roles.flatMap((r) => ROLE_PERMISSIONS[r]))];
}
