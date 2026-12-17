import { describe, expect, it } from 'vitest';
import {
  availableTransitions,
  canTransition,
  CASE_STATUSES,
  CASE_TRANSITIONS,
  checkDocument,
  computeDueAt,
  countActiveFilters,
  evaluateSla,
  parseSortParam,
  percentChange,
  sortTasksByUrgency,
  toSortParam,
  workflowStepIndex,
  type Task,
} from '../src';

const H = 3_600_000;
const created = '2026-12-18T00:00:00.000Z';

describe('workflow', () => {
  it('allows only defined transitions and CLOSED is terminal', () => {
    expect(canTransition('NEW', 'IN_PROGRESS')).toBe(true);
    expect(canTransition('NEW', 'RESOLVED')).toBe(false);
    expect(CASE_TRANSITIONS.CLOSED).toEqual([]);
  });

  it('every transition target is a known status', () => {
    for (const targets of Object.values(CASE_TRANSITIONS)) {
      for (const t of targets) expect(CASE_STATUSES).toContain(t);
    }
  });

  it('respects the backend allow-list', () => {
    expect(availableTransitions('IN_PROGRESS', ['RESOLVED', 'CLOSED'])).toEqual(['RESOLVED']);
    expect(availableTransitions('IN_PROGRESS')).toEqual([
      'PENDING_CUSTOMER',
      'ESCALATED',
      'RESOLVED',
    ]);
  });

  it('maps side states onto the stepper', () => {
    expect(workflowStepIndex('ESCALATED')).toBe(1);
    expect(workflowStepIndex('CLOSED')).toBe(3);
  });
});

describe('SLA', () => {
  const dueAt = computeDueAt(created, 'HIGH'); // 24h

  it('computes due dates from priority', () => {
    expect(dueAt).toBe('2026-12-19T00:00:00.000Z');
  });

  it.each([
    [1, 'IN_PROGRESS', 'ON_TRACK'],
    [19, 'IN_PROGRESS', 'AT_RISK'],
    [25, 'IN_PROGRESS', 'BREACHED'],
    [10, 'PENDING_CUSTOMER', 'PAUSED'],
  ] as const)('after %ih in %s the state is %s', (hours, status, expected) => {
    const now = new Date(new Date(created).getTime() + hours * H);
    expect(evaluateSla({ status, createdAt: created, dueAt }, now).state).toBe(expected);
  });

  it('closed cases are MET or BREACHED based on resolution time', () => {
    expect(
      evaluateSla({
        status: 'RESOLVED',
        createdAt: created,
        dueAt,
        resolvedAt: '2026-12-18T05:00:00Z',
      }).state,
    ).toBe('MET');
    expect(
      evaluateSla({
        status: 'CLOSED',
        createdAt: created,
        dueAt,
        resolvedAt: '2026-12-20T00:00:00Z',
      }).state,
    ).toBe('BREACHED');
  });
});

describe('rules', () => {
  it('sorts tasks by due date, done last', () => {
    const base = { caseId: 'c', caseNumber: 'CM-1', title: 't' } as const;
    const tasks: Task[] = [
      { ...base, id: 'a', status: 'DONE', priority: 'CRITICAL', dueAt: '2026-01-01T00:00:00Z' },
      { ...base, id: 'b', status: 'OPEN', priority: 'LOW', dueAt: '2026-01-03T00:00:00Z' },
      { ...base, id: 'c', status: 'OPEN', priority: 'HIGH', dueAt: '2026-01-02T00:00:00Z' },
    ];
    expect(sortTasksByUrgency(tasks).map((t) => t.id)).toEqual(['c', 'b', 'a']);
  });

  it('validates documents against policy', () => {
    expect(checkDocument({ sizeBytes: 1000, contentType: 'application/pdf' })).toBeNull();
    expect(checkDocument({ sizeBytes: 50 * 1024 * 1024, contentType: 'application/pdf' })).toBe(
      'TOO_LARGE',
    );
    expect(checkDocument({ sizeBytes: 10, contentType: 'application/x-msdownload' })).toBe(
      'TYPE_NOT_ALLOWED',
    );
  });

  it('computes percent change', () => {
    expect(percentChange(110, 100)).toBeCloseTo(0.1);
    expect(percentChange(5, 0)).toBeNull();
  });
});

describe('search criteria', () => {
  it('round-trips sort params and rejects unknown fields', () => {
    expect(parseSortParam(toSortParam({ field: 'dueAt', direction: 'asc' }))).toEqual({
      field: 'dueAt',
      direction: 'asc',
    });
    expect(parseSortParam('password,asc')).toBeUndefined();
  });
  it('counts active filters', () => {
    expect(countActiveFilters({ page: 0, size: 25, q: 'x', status: ['NEW'], priority: [] })).toBe(
      2,
    );
  });
});
