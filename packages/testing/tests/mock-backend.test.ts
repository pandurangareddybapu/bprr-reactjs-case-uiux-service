import { ApiError, createApi, createHttpTransport, createNativeTransport } from '@cm/api-client';
import { setupServer } from 'msw/node';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createHandlers, createMockBackend, createMockFetch, type MockBackend } from '../src';

let backend: MockBackend;
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());
beforeEach(() => {
  backend = createMockBackend({ now: new Date('2026-12-18T12:00:00Z') });
  server.resetHandlers(...createHandlers(backend));
});

const webApi = () => createApi(createHttpTransport({ baseUrl: 'http://localhost/api/v1' }));

async function signIn(username: string) {
  const api = webApi();
  await api.session.create({ username, password: 'x' });
  return api;
}

describe('mock backend over MSW', () => {
  it('requires authentication', async () => {
    await expect(webApi().cases.search({ page: 0, size: 10 })).rejects.toMatchObject({
      kind: 'unauthorized',
    });
  });

  it('pages, filters and sorts on the server', async () => {
    const api = await signIn('admin');
    const page = await api.cases.search({
      page: 0,
      size: 10,
      priority: ['CRITICAL'],
      sort: { field: 'dueAt', direction: 'asc' },
    });
    expect(page.content).toHaveLength(10);
    expect(page.totalElements).toBeGreaterThan(10);
    expect(page.content.every((c) => c.priority === 'CRITICAL')).toBe(true);
    const dues = page.content.map((c) => c.dueAt);
    expect([...dues].sort()).toEqual(dues);
  });

  it('enforces RBAC: auditors cannot create, agents cannot export', async () => {
    const auditor = await signIn('auditor');
    await expect(
      auditor.cases.create({
        title: 'Blocked attempt',
        description: 'Should be forbidden',
        priority: 'LOW',
        category: 'GENERAL',
        channel: 'WEB',
        customerId: 'cus-1000',
        teamId: 'team-care',
      }),
    ).rejects.toMatchObject({ kind: 'forbidden' });
    const agent = await signIn('agent');
    await expect(agent.cases.exportCsv({})).rejects.toMatchObject({ kind: 'forbidden' });
  });

  it('masks PII unless the caller may see it', async () => {
    const agent = await signIn('agent');
    const masked = await agent.customers.get('cus-1000');
    expect(masked.sensitiveMasked).toBe(true);
    expect(masked.email).toContain('•');
    const supervisor = await signIn('supervisor');
    expect((await supervisor.customers.get('cus-1000')).sensitiveMasked).toBe(false);
  });

  it('creates a case, transitions it and enforces the workflow', async () => {
    const api = await signIn('supervisor');
    const created = await api.cases.create({
      title: 'Card blocked abroad',
      description: 'Customer card blocked while travelling.',
      priority: 'HIGH',
      category: 'FRAUD',
      channel: 'PHONE',
      customerId: 'cus-1001',
      teamId: 'team-care',
    });
    expect(created.status).toBe('NEW');
    expect(created.allowedTransitions).toContain('IN_PROGRESS');
    const moved = await api.cases.transition(created.id, { targetStatus: 'IN_PROGRESS' });
    expect(moved.status).toBe('IN_PROGRESS');
    await expect(api.cases.transition(created.id, { targetStatus: 'NEW' })).rejects.toMatchObject({
      kind: 'validation',
      status: 422,
    });
    const activity = await api.cases.activities(created.id);
    expect(activity.map((a) => a.type)).toEqual(['STATUS_CHANGED', 'CREATED']);
  });

  it('detects optimistic-locking conflicts', async () => {
    const api = await signIn('admin');
    const c = (await api.cases.search({ page: 0, size: 1, status: ['IN_PROGRESS'] })).content[0]!;
    await api.cases.update(c.id, { title: 'First edit wins' }, c.version);
    const error = await api.cases
      .update(c.id, { title: 'Stale edit' }, c.version)
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).kind).toBe('conflict');
  });

  it('neutralises CSV formula injection in exports', async () => {
    const api = await signIn('admin');
    const created = await api.cases.create({
      title: '=HYPERLINK("http://evil")',
      description: 'Injection attempt in title',
      priority: 'LOW',
      category: 'GENERAL',
      channel: 'WEB',
      customerId: 'cus-1000',
      teamId: 'team-care',
    });
    const csv = await api.cases.exportCsv({ q: 'HYPERLINK' });
    expect(csv).toContain(`"'=HYPERLINK(""http://evil"")"`);
    expect(created.caseNumber).toMatch(/^CM-/);
  });

  it('serves native clients a bearer token via in-process mock fetch', async () => {
    const fetch = createMockFetch(createHandlers(backend));
    let token: string | null = null;
    const api = createApi(
      createNativeTransport({
        baseUrl: 'http://mock.local/api/v1',
        fetch,
        getAccessToken: async () => token,
        defaultHeaders: { 'X-Client-Platform': 'native' },
      }),
    );
    const session = await api.session.create({ username: 'agent', password: 'x' });
    expect(session.accessToken).toBeTruthy();
    token = session.accessToken!;
    backend.logout(); // drop cookie-style session: bearer alone must work
    expect((await api.session.me()).username).toBe('agent');
    expect((await api.tasks.mine()).length).toBeGreaterThan(0);
  });

  it('builds a dashboard summary', async () => {
    const api = await signIn('supervisor');
    const d = await api.dashboard.summary();
    expect(d.trend).toHaveLength(14);
    expect(d.openCases.value).toBeGreaterThan(0);
    expect(d.attention.length).toBeGreaterThan(0);
  });
});
