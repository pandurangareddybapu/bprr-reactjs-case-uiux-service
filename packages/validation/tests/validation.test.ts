import { describe, expect, it } from 'vitest';
import {
  caseSearchParamsSchema,
  createCaseSchema,
  loginSchema,
  parseValidationMessage,
  sessionResponseSchema,
  transitionSchema,
} from '../src';

describe('createCaseSchema', () => {
  const valid = {
    title: 'Card payment declined twice',
    description: 'Customer reports two declined payments at the same merchant.',
    priority: 'HIGH',
    category: 'BILLING',
    channel: 'PHONE',
    customerId: 'cus-1',
    teamId: 'team-billing',
  };

  it('accepts a valid payload and defaults tags', () => {
    const parsed = createCaseSchema.parse(valid);
    expect(parsed.tags).toEqual([]);
  });

  it('returns translatable message keys', () => {
    const result = createCaseSchema.safeParse({ ...valid, title: 'abc', customerId: '' });
    expect(result.success).toBe(false);
    const issues = result.error!.issues.map((i) => [i.path.join('.'), i.message]);
    expect(issues).toContainEqual(['title', 'validation.tooShort|5']);
    expect(issues).toContainEqual(['customerId', 'validation.required']);
    expect(parseValidationMessage('validation.tooShort|5')).toEqual({
      key: 'validation.tooShort',
      params: { min: 5 },
    });
  });
});

describe('transitionSchema', () => {
  it('requires a comment when escalating', () => {
    expect(transitionSchema.safeParse({ targetStatus: 'ESCALATED' }).success).toBe(false);
    expect(transitionSchema.safeParse({ targetStatus: 'ESCALATED', comment: 'VIP' }).success).toBe(
      true,
    );
    expect(transitionSchema.safeParse({ targetStatus: 'RESOLVED' }).success).toBe(true);
  });
});

describe('caseSearchParamsSchema', () => {
  it('parses comma lists and drops malicious or invalid values', () => {
    const parsed = caseSearchParamsSchema.parse({
      status: 'NEW,ESCALATED',
      priority: 'NOPE',
      page: '-3',
      size: '1000',
      unassigned: 'true',
    });
    expect(parsed.status).toEqual(['NEW', 'ESCALATED']);
    expect(parsed.priority).toBeUndefined();
    expect(parsed.page).toBe(0);
    expect(parsed.size).toBe(25);
    expect(parsed.unassigned).toBe(true);
  });
});

describe('boundary schemas', () => {
  it('rejects malformed session responses', () => {
    expect(loginSchema.safeParse({ username: ' ', password: 'x' }).success).toBe(false);
    expect(sessionResponseSchema.safeParse({ user: { id: 'u1' }, expiresAt: 'x' }).success).toBe(
      false,
    );
  });
});
