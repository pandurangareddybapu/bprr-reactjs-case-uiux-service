import type { Priority, StatusTone } from './types';

export const PRIORITY_META: Record<
  Priority,
  { weight: number; tone: StatusTone; slaHours: number }
> = {
  CRITICAL: { weight: 4, tone: 'danger', slaHours: 4 },
  HIGH: { weight: 3, tone: 'warning', slaHours: 24 },
  MEDIUM: { weight: 2, tone: 'info', slaHours: 72 },
  LOW: { weight: 1, tone: 'neutral', slaHours: 120 },
};

/** Sort comparator: most urgent first. */
export function comparePriorityDesc(a: Priority, b: Priority): number {
  return PRIORITY_META[b].weight - PRIORITY_META[a].weight;
}
