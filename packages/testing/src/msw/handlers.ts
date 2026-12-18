import { delay, http, HttpResponse, type HttpHandler } from 'msw';
import { MockHttpError, type MockBackend } from '../mock-backend/db';

export interface HandlerOptions {
  /** Base path pattern; `*` matches any origin (default `*\/api/v1`). */
  basePath?: string;
  /** Artificial latency to make loading states visible (0 in tests). */
  latencyMs?: number;
}

const list = (url: URL, key: string) => {
  const values = url.searchParams
    .getAll(key)
    .flatMap((v) => v.split(','))
    .filter(Boolean);
  return values.length ? values : undefined;
};
const num = (url: URL, key: string, fallback: number) => {
  const v = Number(url.searchParams.get(key));
  return Number.isFinite(v) && url.searchParams.has(key) ? v : fallback;
};
const str = (url: URL, key: string) => url.searchParams.get(key) ?? undefined;

function problem(error: unknown, request: Request) {
  const correlationId = request.headers.get('X-Correlation-ID') ?? undefined;
  if (error instanceof MockHttpError) {
    return HttpResponse.json(
      {
        type: 'about:blank',
        title: error.title,
        status: error.status,
        correlationId,
        errors: error.errors,
      },
      { status: error.status, headers: { 'content-type': 'application/problem+json' } },
    );
  }
  return HttpResponse.json(
    { title: 'Internal error', status: 500, correlationId },
    { status: 500, headers: { 'content-type': 'application/problem+json' } },
  );
}

/**
 * MSW request handlers that expose the mock backend over HTTP. The same array
 * powers Vitest (msw/node), the web dev server (msw/browser service worker) and
 * the mobile demo (in-process `getResponse`).
 */
export function createHandlers(backend: MockBackend, options: HandlerOptions = {}): HttpHandler[] {
  const base = options.basePath ?? '*/api/v1';
  const latency = options.latencyMs ?? 0;

  type Ctx = {
    request: Request;
    params: Record<string, string | readonly string[] | undefined>;
    url: URL;
    auth: string | null;
  };
  const route =
    (fn: (ctx: Ctx) => unknown | Promise<unknown>, status = 200) =>
    async ({
      request,
      params,
    }: {
      request: Request;
      params: Record<string, string | readonly string[] | undefined>;
    }) => {
      if (latency) await delay(latency);
      try {
        const result = await fn({
          request,
          params,
          url: new URL(request.url),
          auth: request.headers.get('Authorization'),
        });
        if (result instanceof Response) return result;
        if (result === undefined) return new HttpResponse(null, { status: 204 });
        return HttpResponse.json(result as Record<string, unknown>, { status });
      } catch (error) {
        return problem(error, request);
      }
    };
  const id = (p: Ctx['params'], key: string) => String(p[key]);

  return [
    http.post(
      `${base}/auth/session`,
      route(async ({ request }) => {
        const body = (await request.json()) as { username?: string; password?: string };
        const native = request.headers.get('X-Client-Platform') === 'native';
        return backend.login(body.username ?? '', body.password ?? '', native);
      }),
    ),
    http.delete(
      `${base}/auth/session`,
      route(() => void backend.logout()),
    ),
    http.get(
      `${base}/me`,
      route(({ auth }) => backend.me(auth)),
    ),

    http.get(
      `${base}/cases/export`,
      route(
        ({ auth, url }) =>
          new HttpResponse(
            backend.exportCases(auth, {
              q: str(url, 'q'),
              status: list(url, 'status'),
              priority: list(url, 'priority'),
            }),
            {
              headers: {
                'content-type': 'text/csv; charset=utf-8',
                'content-disposition': 'attachment; filename="cases.csv"',
              },
            },
          ),
      ),
    ),
    http.post(
      `${base}/cases/bulk-assignment`,
      route(async ({ auth, request }) =>
        backend.bulkAssign(
          auth,
          (await request.json()) as { caseIds: string[]; assigneeId: string },
        ),
      ),
    ),
    http.get(
      `${base}/cases`,
      route(({ auth, url }) =>
        backend.searchCases(auth, {
          q: str(url, 'q'),
          status: list(url, 'status'),
          priority: list(url, 'priority'),
          category: list(url, 'category'),
          slaState: list(url, 'slaState'),
          assigneeId: str(url, 'assigneeId'),
          teamId: str(url, 'teamId'),
          customerId: str(url, 'customerId'),
          unassigned: url.searchParams.get('unassigned') === 'true',
          sort: str(url, 'sort'),
          page: num(url, 'page', 0),
          size: num(url, 'size', 25),
        }),
      ),
    ),
    http.post(
      `${base}/cases`,
      route(
        async ({ auth, request }) =>
          backend.createCase(
            auth,
            (await request.json()) as Parameters<MockBackend['createCase']>[1],
          ),
        201,
      ),
    ),
    http.get(
      `${base}/cases/:caseId`,
      route(({ auth, params }) => backend.getCase(auth, id(params, 'caseId'))),
    ),
    http.patch(
      `${base}/cases/:caseId`,
      route(async ({ auth, params, request }) =>
        backend.updateCase(
          auth,
          id(params, 'caseId'),
          (await request.json()) as Parameters<MockBackend['updateCase']>[2],
          request.headers.get('If-Match'),
        ),
      ),
    ),
    http.post(
      `${base}/cases/:caseId/transitions`,
      route(async ({ auth, params, request }) =>
        backend.transitionCase(
          auth,
          id(params, 'caseId'),
          (await request.json()) as Parameters<MockBackend['transitionCase']>[2],
        ),
      ),
    ),
    http.put(
      `${base}/cases/:caseId/assignment`,
      route(async ({ auth, params, request }) =>
        backend.assignCase(
          auth,
          id(params, 'caseId'),
          (await request.json()) as Parameters<MockBackend['assignCase']>[2],
        ),
      ),
    ),
    http.get(
      `${base}/cases/:caseId/activities`,
      route(({ auth, params }) => backend.activities(auth, id(params, 'caseId'))),
    ),
    http.post(
      `${base}/cases/:caseId/comments`,
      route(
        async ({ auth, params, request }) =>
          backend.comment(
            auth,
            id(params, 'caseId'),
            (await request.json()) as { body: string; internal: boolean },
          ),
        201,
      ),
    ),
    http.get(
      `${base}/cases/:caseId/documents`,
      route(({ auth, params }) => backend.caseDocuments(auth, id(params, 'caseId'))),
    ),
    http.post(
      `${base}/cases/:caseId/documents`,
      route(async ({ auth, params, request }) => {
        const form = await request.formData();
        // RN's FormData typing lacks get(); the runtime (whatwg-fetch / undici) provides it.
        const entry = (form as unknown as { get(name: string): unknown }).get('file');
        let file: { name: string; type: string; size: number; blob?: Blob };
        if (
          entry &&
          typeof entry === 'object' &&
          'size' in entry &&
          typeof (entry as Blob).size === 'number'
        ) {
          const blob = entry as Blob & { name?: string };
          file = { name: blob.name ?? 'upload', type: blob.type, size: blob.size, blob };
        } else if (entry && typeof entry === 'object' && 'uri' in entry) {
          // React Native FormData part: { uri, name, type }
          const part = entry as { name?: string; type?: string; size?: number };
          file = {
            name: part.name ?? 'upload',
            type: part.type ?? 'application/octet-stream',
            size: part.size ?? 0,
          };
        } else {
          throw new MockHttpError(400, 'Missing file', [{ field: 'file', message: 'Required' }]);
        }
        return backend.uploadDocument(auth, id(params, 'caseId'), file);
      }, 201),
    ),
    http.get(
      `${base}/documents/:documentId/content`,
      route(async ({ auth, params }) => {
        const { doc, blob } = backend.downloadDocument(auth, id(params, 'documentId'));
        return new HttpResponse(await blob.arrayBuffer(), {
          headers: {
            'content-type': blob.type || doc.contentType,
            'content-disposition': `attachment; filename="${doc.fileName}"`,
          },
        });
      }),
    ),
    http.get(
      `${base}/documents`,
      route(({ auth, url }) =>
        backend.searchDocuments(auth, {
          q: str(url, 'q'),
          page: num(url, 'page', 0),
          size: num(url, 'size', 25),
        }),
      ),
    ),

    http.get(
      `${base}/customers`,
      route(({ auth, url }) =>
        backend.searchCustomers(auth, {
          q: str(url, 'q'),
          status: list(url, 'status'),
          segment: list(url, 'segment'),
          sort: str(url, 'sort'),
          page: num(url, 'page', 0),
          size: num(url, 'size', 25),
        }),
      ),
    ),
    http.get(
      `${base}/customers/:customerId`,
      route(({ auth, params }) => backend.getCustomer(auth, id(params, 'customerId'))),
    ),

    http.get(
      `${base}/tasks`,
      route(({ auth, url }) => backend.myTasks(auth, list(url, 'status'))),
    ),
    http.patch(
      `${base}/tasks/:taskId`,
      route(async ({ auth, params, request }) =>
        backend.updateTask(
          auth,
          id(params, 'taskId'),
          ((await request.json()) as { status: 'OPEN' }).status,
        ),
      ),
    ),
    http.get(
      `${base}/notifications`,
      route(({ auth }) => backend.notifications(auth)),
    ),
    http.post(
      `${base}/notifications/read-all`,
      route(({ auth }) => void backend.markRead(auth)),
    ),
    http.post(
      `${base}/notifications/:notificationId/read`,
      route(({ auth, params }) => void backend.markRead(auth, id(params, 'notificationId'))),
    ),

    http.get(
      `${base}/dashboard/summary`,
      route(({ auth, url }) => backend.dashboard(auth, str(url, 'teamId'))),
    ),
    http.get(
      `${base}/users`,
      route(({ auth, url }) => backend.users(auth, str(url, 'teamId'))),
    ),
    http.get(
      `${base}/teams`,
      route(({ auth }) => backend.teams(auth)),
    ),
  ];
}
