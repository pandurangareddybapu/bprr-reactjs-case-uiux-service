import { createHash, randomBytes } from 'node:crypto';
import type { User } from '@cm/domain';
import { describe, expect, it } from 'vitest';
import {
  base64UrlEncode,
  buildAuthorizationUrl,
  canAssignCase,
  canEditCase,
  canViewSensitiveCustomerData,
  createMemoryStorage,
  createPkcePair,
  isSessionExpired,
  permissionsForRoles,
  visibleNavItems,
} from '../src';

const teams = [{ id: 'team-a', name: 'A' }];
const user = (roles: User['roles'], id = 'u1'): User => ({
  id,
  username: id,
  displayName: id,
  email: `${id}@example.com`,
  roles,
  permissions: permissionsForRoles(roles),
  teams,
});

describe('resource policies', () => {
  const mine = { assigneeId: 'u1', teamId: 'team-a', status: 'IN_PROGRESS' } as const;
  const other = { assigneeId: 'u2', teamId: 'team-a', status: 'IN_PROGRESS' } as const;
  const foreign = { assigneeId: 'u3', teamId: 'team-z', status: 'IN_PROGRESS' } as const;

  it('agents edit their own or unassigned team cases only', () => {
    const agent = user(['AGENT']);
    expect(canEditCase(agent, mine)).toBe(true);
    expect(canEditCase(agent, { ...other, assigneeId: null })).toBe(true);
    expect(canEditCase(agent, other)).toBe(false);
    expect(canAssignCase(agent, mine)).toBe(false);
  });

  it('supervisors manage their team; admins everything; auditors nothing', () => {
    expect(canEditCase(user(['SUPERVISOR']), other)).toBe(true);
    expect(canEditCase(user(['SUPERVISOR']), foreign)).toBe(false);
    expect(canEditCase(user(['ADMIN']), foreign)).toBe(true);
    expect(canEditCase(user(['AUDITOR']), mine)).toBe(false);
    expect(canEditCase(user(['ADMIN']), { ...mine, status: 'CLOSED' })).toBe(false);
  });

  it('only privileged roles see sensitive data and admin nav', () => {
    expect(canViewSensitiveCustomerData(user(['AGENT']))).toBe(false);
    expect(canViewSensitiveCustomerData(user(['SUPERVISOR']))).toBe(true);
    expect(visibleNavItems(user(['AGENT']).permissions).map((n) => n.id)).not.toContain(
      'administration',
    );
    expect(visibleNavItems(user(['ADMIN']).permissions).map((n) => n.id)).toContain(
      'administration',
    );
    expect(canEditCase(null, mine)).toBe(false);
  });
});

describe('session helpers', () => {
  it('treats sessions as expired within the skew window', () => {
    const now = Date.parse('2026-12-18T10:00:00Z');
    expect(isSessionExpired({ expiresAt: '2026-12-18T10:00:10Z' }, now)).toBe(true);
    expect(isSessionExpired({ expiresAt: '2026-12-18T11:00:00Z' }, now)).toBe(false);
  });

  it('memory storage round-trips values', async () => {
    const s = createMemoryStorage();
    await s.setItem('k', 'v');
    expect(await s.getItem('k')).toBe('v');
    await s.deleteItem('k');
    expect(await s.getItem('k')).toBeNull();
  });
});

describe('PKCE', () => {
  it('base64url matches Node', () => {
    for (const len of [0, 1, 2, 3, 31, 32]) {
      const bytes = randomBytes(len);
      expect(base64UrlEncode(bytes)).toBe(bytes.toString('base64url'));
    }
  });

  it('creates an S256 challenge and authorisation URL', async () => {
    const pair = await createPkcePair({
      randomBytes: (n) => new Uint8Array(randomBytes(n)),
      sha256: async (d) => new Uint8Array(createHash('sha256').update(d).digest()),
    });
    expect(pair.codeVerifier).toHaveLength(43);
    expect(pair.codeChallenge).toBe(
      createHash('sha256').update(pair.codeVerifier).digest('base64url'),
    );
    const url = new URL(
      buildAuthorizationUrl(
        'https://idp.example.com/auth',
        {
          issuer: 'https://idp.example.com',
          clientId: 'cm',
          redirectUri: 'cm://cb',
          scopes: ['openid'],
        },
        pair,
        's1',
      ),
    );
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('response_type')).toBe('code');
  });
});
