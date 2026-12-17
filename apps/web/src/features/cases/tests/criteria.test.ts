import { describe, expect, it } from 'vitest';
import { criteriaFromParams, paramsFromCriteria } from '../utils/criteria';

describe('case search URL state', () => {
  it('round-trips criteria through shareable URL params', () => {
    const params = new URLSearchParams(
      'q=refund&status=NEW,ESCALATED&priority=HIGH&page=2&sort=dueAt,asc',
    );
    const criteria = criteriaFromParams(params);
    expect(criteria).toMatchObject({
      q: 'refund',
      status: ['NEW', 'ESCALATED'],
      priority: ['HIGH'],
      page: 2,
      size: 25,
      sort: { field: 'dueAt', direction: 'asc' },
    });
    expect(paramsFromCriteria(criteria).toString()).toBe(
      'q=refund&status=NEW%2CESCALATED&priority=HIGH&page=2&sort=dueAt%2Casc',
    );
  });

  it('drops tampered values and omits defaults', () => {
    const criteria = criteriaFromParams(
      new URLSearchParams('status=HACKED&size=99999&sort=password,asc'),
    );
    expect(criteria.status).toBeUndefined();
    expect(criteria.size).toBe(25);
    expect(criteria.sort).toEqual({ field: 'updatedAt', direction: 'desc' });
    expect(paramsFromCriteria(criteria).toString()).toBe('');
  });
});
