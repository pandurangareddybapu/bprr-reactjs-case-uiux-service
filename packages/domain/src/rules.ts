import { PRIORITY_META } from './priority';
import { evaluateSla } from './sla';
import type {
  CaseSummary,
  CustomerStatus,
  RiskRating,
  StatusTone,
  Task,
  TaskStatus,
} from './types';

export const CUSTOMER_STATUS_TONE: Record<CustomerStatus, StatusTone> = {
  ACTIVE: 'success',
  INACTIVE: 'neutral',
  SUSPENDED: 'danger',
};

export const RISK_TONE: Record<RiskRating, StatusTone> = {
  LOW: 'success',
  MEDIUM: 'warning',
  HIGH: 'danger',
};

export const TASK_STATUS_TONE: Record<TaskStatus, StatusTone> = {
  OPEN: 'info',
  IN_PROGRESS: 'primary',
  DONE: 'success',
};

/**
 * Urgency score used to order work queues: breached first, then by the share of the
 * SLA window consumed, weighted by priority. Pure and deterministic for a given `now`.
 */
export function urgencyScore(
  c: Pick<CaseSummary, 'status' | 'priority' | 'createdAt' | 'dueAt' | 'resolvedAt'>,
  now = new Date(),
): number {
  const sla = evaluateSla(c, now);
  const breachedBoost = sla.state === 'BREACHED' ? 10 : 0;
  return breachedBoost + sla.elapsedFraction * 2 + PRIORITY_META[c.priority].weight;
}

export function sortTasksByUrgency(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.status === 'DONE' && b.status !== 'DONE') return 1;
    if (b.status === 'DONE' && a.status !== 'DONE') return -1;
    const byDue = new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    return byDue !== 0
      ? byDue
      : PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight;
  });
}

/** Document upload policy (also enforced by the backend). */
export const DOCUMENT_POLICY = {
  maxSizeBytes: 10 * 1024 * 1024,
  allowedContentTypes: [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/heic',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
} as const;

export type DocumentRejection = 'TOO_LARGE' | 'TYPE_NOT_ALLOWED';

export function checkDocument(file: {
  sizeBytes: number;
  contentType: string;
}): DocumentRejection | null {
  if (file.sizeBytes > DOCUMENT_POLICY.maxSizeBytes) return 'TOO_LARGE';
  if (!(DOCUMENT_POLICY.allowedContentTypes as readonly string[]).includes(file.contentType))
    return 'TYPE_NOT_ALLOWED';
  return null;
}

/** Percent change helper for KPI trend indicators. `null` when there is no baseline. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / Math.abs(previous);
}
