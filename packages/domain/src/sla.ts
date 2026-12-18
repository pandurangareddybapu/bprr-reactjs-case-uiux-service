import { PRIORITY_META } from './priority';
import type { CaseStatus, Priority, SlaState, StatusTone } from './types';
import { CASE_STATUS_META } from './workflow';

const HOUR = 3_600_000;

/** Fraction of the SLA window remaining below which a case is "at risk". */
export const SLA_AT_RISK_THRESHOLD = 0.25;

export const SLA_STATE_META: Record<SlaState, { tone: StatusTone; urgent: boolean }> = {
  ON_TRACK: { tone: 'success', urgent: false },
  AT_RISK: { tone: 'warning', urgent: true },
  BREACHED: { tone: 'danger', urgent: true },
  MET: { tone: 'neutral', urgent: false },
  PAUSED: { tone: 'secondary', urgent: false },
};

export function slaTargetHours(priority: Priority): number {
  return PRIORITY_META[priority].slaHours;
}

export function computeDueAt(createdAt: string | Date, priority: Priority): string {
  const start = new Date(createdAt).getTime();
  return new Date(start + slaTargetHours(priority) * HOUR).toISOString();
}

export interface SlaInput {
  status: CaseStatus;
  createdAt: string;
  dueAt: string;
  resolvedAt?: string | null;
}

export interface SlaSnapshot {
  state: SlaState;
  /** Milliseconds until due (negative when overdue). */
  remainingMs: number;
  /** 0 → just opened, 1 → due now, >1 → overdue. */
  elapsedFraction: number;
}

/**
 * Pure SLA evaluation shared by web and mobile. The backend also returns
 * `slaState`; clients recompute locally so countdowns tick without refetching.
 */
export function evaluateSla(input: SlaInput, now: Date = new Date()): SlaSnapshot {
  const created = new Date(input.createdAt).getTime();
  const due = new Date(input.dueAt).getTime();
  const window = Math.max(1, due - created);
  const meta = CASE_STATUS_META[input.status];

  if (!meta.open) {
    const resolved = input.resolvedAt ? new Date(input.resolvedAt).getTime() : now.getTime();
    return {
      state: resolved <= due ? 'MET' : 'BREACHED',
      remainingMs: due - resolved,
      elapsedFraction: (resolved - created) / window,
    };
  }

  const remainingMs = due - now.getTime();
  const elapsedFraction = (now.getTime() - created) / window;
  let state: SlaState;
  if (remainingMs < 0) state = 'BREACHED';
  else if (meta.pausesSla) state = 'PAUSED';
  else if (remainingMs / window <= SLA_AT_RISK_THRESHOLD) state = 'AT_RISK';
  else state = 'ON_TRACK';
  return { state, remainingMs, elapsedFraction };
}
