import type { CaseCategory, CaseStatus, Priority, SlaState } from './types';

export type SortDirection = 'asc' | 'desc';

export const CASE_SORT_FIELDS = [
  'caseNumber',
  'title',
  'status',
  'priority',
  'customerName',
  'assigneeName',
  'createdAt',
  'updatedAt',
  'dueAt',
] as const;
export type CaseSortField = (typeof CASE_SORT_FIELDS)[number];

/**
 * Platform-neutral case search criteria. Web serialises it to URL search params,
 * mobile keeps it in screen state; both pass it to the same query definition.
 */
export interface CaseSearchCriteria {
  q?: string;
  status?: CaseStatus[];
  priority?: Priority[];
  category?: CaseCategory[];
  slaState?: SlaState[];
  assigneeId?: string;
  teamId?: string;
  customerId?: string;
  unassigned?: boolean;
  page: number;
  size: number;
  sort?: { field: CaseSortField; direction: SortDirection };
}

export const DEFAULT_PAGE_SIZE = 25;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

export const DEFAULT_CASE_CRITERIA: CaseSearchCriteria = {
  page: 0,
  size: DEFAULT_PAGE_SIZE,
  sort: { field: 'updatedAt', direction: 'desc' },
};

export function toSortParam(sort: CaseSearchCriteria['sort']): string | undefined {
  return sort ? `${sort.field},${sort.direction}` : undefined;
}

export function parseSortParam(value: string | null | undefined): CaseSearchCriteria['sort'] {
  if (!value) return undefined;
  const [field, direction] = value.split(',');
  if (!(CASE_SORT_FIELDS as readonly string[]).includes(field ?? '')) return undefined;
  return { field: field as CaseSortField, direction: direction === 'asc' ? 'asc' : 'desc' };
}

/** Number of user-set filters (ignores paging/sort), for "3 active filters" badges. */
export function countActiveFilters(c: CaseSearchCriteria): number {
  return (
    (c.q ? 1 : 0) +
    (c.status?.length ? 1 : 0) +
    (c.priority?.length ? 1 : 0) +
    (c.category?.length ? 1 : 0) +
    (c.slaState?.length ? 1 : 0) +
    (c.assigneeId ? 1 : 0) +
    (c.teamId ? 1 : 0) +
    (c.unassigned ? 1 : 0)
  );
}
