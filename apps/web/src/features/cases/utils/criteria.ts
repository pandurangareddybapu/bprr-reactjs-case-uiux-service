import {
  DEFAULT_CASE_CRITERIA,
  parseSortParam,
  toSortParam,
  type CaseSearchCriteria,
} from '@cm/domain';
import { caseSearchParamsSchema } from '@cm/validation';

/** URL search params (untrusted) → validated criteria. */
export function criteriaFromParams(params: URLSearchParams): CaseSearchCriteria {
  const raw = Object.fromEntries(
    [...new Set(params.keys())].map((k) => [k, params.getAll(k).join(',')]),
  );
  const p = caseSearchParamsSchema.parse(raw);
  return {
    q: p.q || undefined,
    status: p.status,
    priority: p.priority,
    category: p.category,
    slaState: p.slaState,
    assigneeId: p.assigneeId,
    teamId: p.teamId,
    unassigned: p.unassigned,
    page: p.page,
    size: p.size,
    sort: parseSortParam(p.sort) ?? DEFAULT_CASE_CRITERIA.sort,
  };
}

/** Criteria → compact, shareable URL params (defaults omitted). */
export function paramsFromCriteria(c: CaseSearchCriteria): URLSearchParams {
  const out = new URLSearchParams();
  if (c.q) out.set('q', c.q);
  for (const key of ['status', 'priority', 'category', 'slaState'] as const) {
    const v = c[key];
    if (v?.length) out.set(key, v.join(','));
  }
  if (c.assigneeId) out.set('assigneeId', c.assigneeId);
  if (c.teamId) out.set('teamId', c.teamId);
  if (c.unassigned) out.set('unassigned', 'true');
  if (c.page) out.set('page', String(c.page));
  if (c.size !== DEFAULT_CASE_CRITERIA.size) out.set('size', String(c.size));
  const sort = toSortParam(c.sort);
  if (sort && sort !== toSortParam(DEFAULT_CASE_CRITERIA.sort)) out.set('sort', sort);
  return out;
}
