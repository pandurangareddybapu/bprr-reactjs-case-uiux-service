import type { CaseStatus, StatusTone } from './types';

export interface CaseStatusMeta {
  tone: StatusTone;
  /** Counts toward open workload and SLA. */
  open: boolean;
  terminal: boolean;
  /** SLA clock is paused while waiting on the customer. */
  pausesSla: boolean;
}

export const CASE_STATUS_META: Record<CaseStatus, CaseStatusMeta> = {
  NEW: { tone: 'info', open: true, terminal: false, pausesSla: false },
  IN_PROGRESS: { tone: 'primary', open: true, terminal: false, pausesSla: false },
  PENDING_CUSTOMER: { tone: 'secondary', open: true, terminal: false, pausesSla: true },
  ESCALATED: { tone: 'danger', open: true, terminal: false, pausesSla: false },
  RESOLVED: { tone: 'success', open: false, terminal: false, pausesSla: true },
  CLOSED: { tone: 'neutral', open: false, terminal: true, pausesSla: true },
};

/**
 * Case lifecycle. The backend is authoritative (`CaseDetail.allowedTransitions`
 * already reflects the caller's permissions); this table drives the workflow
 * visualisation and lets the UI pre-validate before calling the API.
 */
export const CASE_TRANSITIONS: Record<CaseStatus, readonly CaseStatus[]> = {
  NEW: ['IN_PROGRESS', 'ESCALATED', 'CLOSED'],
  IN_PROGRESS: ['PENDING_CUSTOMER', 'ESCALATED', 'RESOLVED'],
  PENDING_CUSTOMER: ['IN_PROGRESS', 'RESOLVED', 'CLOSED'],
  ESCALATED: ['IN_PROGRESS', 'RESOLVED'],
  RESOLVED: ['CLOSED', 'IN_PROGRESS'],
  CLOSED: [],
};

/** Transitions that require a written reason. */
export const TRANSITIONS_REQUIRING_COMMENT: ReadonlySet<CaseStatus> = new Set([
  'ESCALATED',
  'CLOSED',
  'PENDING_CUSTOMER',
]);

export function canTransition(from: CaseStatus, to: CaseStatus): boolean {
  return CASE_TRANSITIONS[from].includes(to);
}

export function isOpenStatus(status: CaseStatus): boolean {
  return CASE_STATUS_META[status].open;
}

/** The "happy path" shown by workflow steppers. Side states map onto the nearest step. */
export const WORKFLOW_STEPS: readonly CaseStatus[] = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export function workflowStepIndex(status: CaseStatus): number {
  switch (status) {
    case 'PENDING_CUSTOMER':
    case 'ESCALATED':
      return 1;
    default:
      return WORKFLOW_STEPS.indexOf(status);
  }
}

/** Intersects the backend's allowed list with the local workflow, preserving backend order. */
export function availableTransitions(
  status: CaseStatus,
  allowedByBackend?: readonly CaseStatus[],
): CaseStatus[] {
  const local = CASE_TRANSITIONS[status];
  return (allowedByBackend ?? local).filter((s) => local.includes(s));
}
