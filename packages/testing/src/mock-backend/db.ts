import { createLiveEmitter } from '@cm/api-client';
import {
  canAssignCase,
  canEditCase,
  canViewSensitiveCustomerData,
  hasPermission,
  PERMISSIONS,
  type Permission,
} from '@cm/auth-core';
import {
  CASE_STATUS_META,
  CASE_TRANSITIONS,
  computeDueAt,
  evaluateSla,
  PRIORITY_META,
  urgencyScore,
  type Activity,
  type CaseDetail,
  type CaseSummary,
  type Customer,
  type User,
} from '@cm/domain';
import { maskDate, maskEmail, maskMiddle, maskPhone } from '@cm/shared-utils';
import { createSeedData, DEMO_USERS, type SeedData, type SeedOptions } from '../fixtures/seed';

export class MockHttpError extends Error {
  constructor(
    readonly status: number,
    readonly title: string,
    readonly errors?: { field: string; message: string }[],
  ) {
    super(title);
  }
}

/** Persists the emulated BFF session between page reloads (mock only). */
export interface MockSessionStore {
  load(): string | null;
  save(userId: string | null): void;
}

export interface MockBackendOptions extends SeedOptions {
  sessionStore?: MockSessionStore;
  /** Session lifetime in ms (default 8h). */
  sessionTtlMs?: number;
}

const TOKEN_PREFIX = 'mock-token.';

/**
 * In-memory backend that emulates the Spring Boot services closely enough to
 * exercise real UI behaviour: server-side paging/filtering/sorting, RBAC and
 * resource policies, PII masking, optimistic locking, SLA state, uploads and
 * audited CSV export. It is used by MSW in tests, web dev and the mobile demo.
 */
export function createMockBackend(options: MockBackendOptions = {}) {
  const data: SeedData = createSeedData(options);
  const live = createLiveEmitter();
  const blobs = new Map<string, Blob>();
  let sessionUserId: string | null = options.sessionStore?.load() ?? null;
  const ttl = options.sessionTtlMs ?? 8 * 3_600_000;
  let seq = 90_000;

  const findUser = (id: string | null | undefined) => data.users.find((u) => u.id === id);

  function principal(authorization: string | null): User {
    const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null;
    const userId = token?.startsWith(TOKEN_PREFIX)
      ? token.slice(TOKEN_PREFIX.length)
      : sessionUserId;
    const user = findUser(userId);
    if (!user) throw new MockHttpError(401, 'Authentication required');
    return user;
  }

  function require(user: User, permission: Permission) {
    if (!hasPermission(user, permission)) throw new MockHttpError(403, 'Forbidden');
  }

  function canSeeCase(user: User, c: CaseSummary) {
    return (
      user.roles.includes('ADMIN') ||
      user.roles.includes('AUDITOR') ||
      c.assigneeId === user.id ||
      user.teams.some((t) => t.id === c.teamId)
    );
  }

  function refreshSla(c: CaseDetail) {
    c.slaState = evaluateSla(c).state;
    return c;
  }

  function present(user: User, c: CaseDetail): CaseDetail {
    refreshSla(c);
    const editable = canEditCase(user, c) && hasPermission(user, PERMISSIONS.caseTransition);
    return {
      ...c,
      allowedTransitions: editable ? [...CASE_TRANSITIONS[c.status]] : [],
      documentCount: data.documents.filter((d) => d.caseId === c.id).length,
    };
  }

  function summary(c: CaseDetail): CaseSummary {
    const { description: _d, allowedTransitions: _a, documentCount: _c, ...rest } = c;
    return rest;
  }

  function getCase(user: User, id: string): CaseDetail {
    const c = data.cases.find((x) => x.id === id || x.caseNumber === id);
    if (!c || !canSeeCase(user, c)) throw new MockHttpError(404, 'Case not found');
    return c;
  }

  function maskCustomer(user: User, c: Customer): Customer {
    const openCases = data.cases.filter(
      (x) => x.customerId === c.id && CASE_STATUS_META[x.status].open,
    ).length;
    if (canViewSensitiveCustomerData(user)) return { ...c, openCases, sensitiveMasked: false };
    return {
      ...c,
      openCases,
      email: maskEmail(c.email),
      phone: maskPhone(c.phone),
      dateOfBirth: c.dateOfBirth ? maskDate(c.dateOfBirth) : null,
      address: c.address
        ? {
            ...c.address,
            line1: maskMiddle(c.address.line1, 0, 0),
            postalCode: maskMiddle(c.address.postalCode, 1, 0),
          }
        : null,
      sensitiveMasked: true,
    };
  }

  function addActivity(
    caseId: string,
    actor: User,
    type: Activity['type'],
    extra: Partial<Activity> = {},
  ): Activity {
    const activity: Activity = {
      id: `act-${++seq}`,
      caseId,
      type,
      actorName: actor.displayName,
      createdAt: new Date().toISOString(),
      message: null,
      fromValue: null,
      toValue: null,
      internal: false,
      ...extra,
    };
    data.activities.push(activity);
    return activity;
  }

  function touch(c: CaseDetail) {
    c.updatedAt = new Date().toISOString();
    c.version += 1;
    live.emit({ type: 'case.updated', caseId: c.id });
  }

  function paginate<T>(items: T[], page: number, size: number) {
    const safeSize = Math.min(100, Math.max(1, size || 25));
    const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
    const safePage = Math.max(0, page || 0);
    return {
      content: items.slice(safePage * safeSize, safePage * safeSize + safeSize),
      page: safePage,
      size: safeSize,
      totalElements: items.length,
      totalPages,
    };
  }

  function compare(a: unknown, b: unknown) {
    if (a === b) return 0;
    if (a === null || a === undefined) return 1;
    if (b === null || b === undefined) return -1;
    return String(a).localeCompare(String(b), 'en', { numeric: true });
  }

  type CaseQuery = {
    q?: string;
    status?: string[];
    priority?: string[];
    category?: string[];
    slaState?: string[];
    assigneeId?: string;
    teamId?: string;
    customerId?: string;
    unassigned?: boolean;
    sort?: string;
  };

  function filterCases(user: User, q: CaseQuery): CaseDetail[] {
    const term = q.q?.trim().toLowerCase();
    let list = data.cases.filter((c) => canSeeCase(user, c)).map(refreshSla);
    if (term)
      list = list.filter(
        (c) =>
          c.caseNumber.toLowerCase().includes(term) ||
          c.title.toLowerCase().includes(term) ||
          c.customerName.toLowerCase().includes(term),
      );
    if (q.status?.length) list = list.filter((c) => q.status!.includes(c.status));
    if (q.priority?.length) list = list.filter((c) => q.priority!.includes(c.priority));
    if (q.category?.length) list = list.filter((c) => q.category!.includes(c.category));
    if (q.slaState?.length) list = list.filter((c) => q.slaState!.includes(c.slaState));
    if (q.assigneeId) list = list.filter((c) => c.assigneeId === q.assigneeId);
    if (q.teamId) list = list.filter((c) => c.teamId === q.teamId);
    if (q.customerId) list = list.filter((c) => c.customerId === q.customerId);
    if (q.unassigned) list = list.filter((c) => !c.assigneeId);
    const [field = 'updatedAt', dir = 'desc'] = (q.sort ?? 'updatedAt,desc').split(',');
    const allowed = [
      'caseNumber',
      'title',
      'status',
      'priority',
      'customerName',
      'assigneeName',
      'createdAt',
      'updatedAt',
      'dueAt',
    ];
    const key = (allowed.includes(field) ? field : 'updatedAt') as keyof CaseDetail;
    const sign = dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) =>
      key === 'priority'
        ? sign * (PRIORITY_META[a.priority].weight - PRIORITY_META[b.priority].weight)
        : sign * compare(a[key], b[key]),
    );
  }

  function csvCell(value: unknown): string {
    let s = value === null || value === undefined ? '' : String(value);
    // Neutralise spreadsheet formula injection.
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  return {
    data,
    live,
    demoUsers: DEMO_USERS,
    reset() {
      const fresh = createSeedData(options);
      Object.assign(data, fresh);
    },

    // ── session ─────────────────────────────────────────────────────────────
    login(username: string, password: string, native: boolean) {
      const user = data.users.find((u) => u.username === username.trim().toLowerCase());
      if (!user || !password) throw new MockHttpError(401, 'Invalid credentials');
      sessionUserId = user.id;
      options.sessionStore?.save(user.id);
      return {
        user,
        accessToken: native ? `${TOKEN_PREFIX}${user.id}` : undefined,
        expiresAt: new Date(Date.now() + ttl).toISOString(),
      };
    },
    logout() {
      sessionUserId = null;
      options.sessionStore?.save(null);
    },
    me: (auth: string | null) => principal(auth),

    // ── cases ───────────────────────────────────────────────────────────────
    searchCases(auth: string | null, q: CaseQuery & { page: number; size: number }) {
      const user = principal(auth);
      require(user, PERMISSIONS.caseRead);
      const page = paginate(filterCases(user, q), q.page, q.size);
      return { ...page, content: page.content.map(summary) };
    },
    exportCases(auth: string | null, q: CaseQuery) {
      const user = principal(auth);
      require(user, PERMISSIONS.caseExport);
      const cols = [
        'caseNumber',
        'title',
        'status',
        'priority',
        'category',
        'customerName',
        'assigneeName',
        'teamName',
        'createdAt',
        'dueAt',
        'slaState',
      ] as const;
      const rows = filterCases(user, q)
        .slice(0, 5000)
        .map((c) => cols.map((k) => csvCell(c[k])).join(','));
      return [cols.join(','), ...rows].join('\n');
    },
    getCase: (auth: string | null, id: string) => {
      const user = principal(auth);
      require(user, PERMISSIONS.caseRead);
      return present(user, getCase(user, id));
    },
    createCase(
      auth: string | null,
      body: {
        title: string;
        description: string;
        priority: CaseDetail['priority'];
        category: CaseDetail['category'];
        channel: CaseDetail['channel'];
        customerId: string;
        teamId: string;
        assigneeId?: string | null;
        tags?: string[];
      },
    ) {
      const user = principal(auth);
      require(user, PERMISSIONS.caseCreate);
      const customer = data.customers.find((c) => c.id === body.customerId);
      const team = data.teams.find((t) => t.id === body.teamId);
      const errors = [
        ...(!customer ? [{ field: 'customerId', message: 'Unknown customer' }] : []),
        ...(!team ? [{ field: 'teamId', message: 'Unknown team' }] : []),
        ...(!body.title || body.title.length < 5
          ? [{ field: 'title', message: 'Title too short' }]
          : []),
      ];
      if (errors.length) throw new MockHttpError(400, 'Validation failed', errors);
      const assignee = findUser(body.assigneeId);
      const now = new Date().toISOString();
      const number = 10001 + data.cases.length;
      const c: CaseDetail = {
        id: `case-${number}`,
        caseNumber: `CM-${number}`,
        title: body.title,
        description: body.description,
        status: 'NEW',
        priority: body.priority,
        category: body.category,
        channel: body.channel,
        customerId: customer!.id,
        customerName: customer!.name,
        assigneeId: assignee?.id ?? null,
        assigneeName: assignee?.displayName ?? null,
        teamId: team!.id,
        teamName: team!.name,
        createdAt: now,
        updatedAt: now,
        dueAt: computeDueAt(now, body.priority),
        resolvedAt: null,
        slaState: 'ON_TRACK',
        tags: body.tags ?? [],
        version: 1,
        allowedTransitions: [],
        documentCount: 0,
      };
      data.cases.unshift(c);
      addActivity(c.id, user, 'CREATED', { message: `Created via ${body.channel.toLowerCase()}` });
      live.emit({ type: 'case.created', caseId: c.id });
      return present(user, c);
    },
    updateCase(
      auth: string | null,
      id: string,
      body: Partial<Pick<CaseDetail, 'title' | 'description' | 'priority' | 'category' | 'tags'>>,
      ifMatch: string | null,
    ) {
      const user = principal(auth);
      const c = getCase(user, id);
      if (!canEditCase(user, c)) throw new MockHttpError(403, 'Forbidden');
      if (ifMatch && Number(ifMatch) !== c.version)
        throw new MockHttpError(409, 'Version conflict');
      if (body.priority && body.priority !== c.priority) {
        addActivity(c.id, user, 'PRIORITY_CHANGED', {
          fromValue: c.priority,
          toValue: body.priority,
        });
        c.dueAt = computeDueAt(c.createdAt, body.priority);
      }
      Object.assign(c, body);
      touch(c);
      return present(user, c);
    },
    transitionCase(
      auth: string | null,
      id: string,
      body: { targetStatus: CaseDetail['status']; comment?: string },
    ) {
      const user = principal(auth);
      require(user, PERMISSIONS.caseTransition);
      const c = getCase(user, id);
      if (!canEditCase(user, c)) throw new MockHttpError(403, 'Forbidden');
      if (!CASE_TRANSITIONS[c.status].includes(body.targetStatus))
        throw new MockHttpError(422, `Cannot move from ${c.status} to ${body.targetStatus}`);
      addActivity(c.id, user, 'STATUS_CHANGED', {
        fromValue: c.status,
        toValue: body.targetStatus,
        message: body.comment ?? null,
      });
      c.status = body.targetStatus;
      c.resolvedAt = CASE_STATUS_META[c.status].open
        ? null
        : (c.resolvedAt ?? new Date().toISOString());
      const task = data.tasks.find((t) => t.caseId === c.id);
      if (task && !CASE_STATUS_META[c.status].open) task.status = 'DONE';
      touch(c);
      return present(user, c);
    },
    assignCase(
      auth: string | null,
      id: string,
      body: { teamId: string; assigneeId?: string | null },
    ) {
      const user = principal(auth);
      const c = getCase(user, id);
      const self = body.assigneeId === user.id && canEditCase(user, c);
      if (!self && !canAssignCase(user, c)) throw new MockHttpError(403, 'Forbidden');
      const team = data.teams.find((t) => t.id === body.teamId);
      if (!team)
        throw new MockHttpError(400, 'Unknown team', [
          { field: 'teamId', message: 'Unknown team' },
        ]);
      const assignee = findUser(body.assigneeId);
      c.teamId = team.id;
      c.teamName = team.name;
      c.assigneeId = assignee?.id ?? null;
      c.assigneeName = assignee?.displayName ?? null;
      addActivity(c.id, user, 'ASSIGNED', { toValue: assignee?.displayName ?? team.name });
      if (assignee) {
        const existing = data.tasks.find((t) => t.caseId === c.id);
        if (existing) existing.assigneeId = assignee.id;
        else
          data.tasks.push({
            id: `task-${++seq}`,
            caseId: c.id,
            caseNumber: c.caseNumber,
            title: `Investigate: ${c.title}`,
            status: 'OPEN',
            priority: c.priority,
            dueAt: c.dueAt,
            assigneeId: assignee.id,
          });
        data.notifications.unshift({
          id: `ntf-${++seq}`,
          userId: assignee.id,
          type: 'CASE_ASSIGNED',
          title: `Assigned: ${c.caseNumber}`,
          body: c.title,
          caseId: c.id,
          read: false,
          createdAt: new Date().toISOString(),
        });
        live.emit({ type: 'notification.created', notificationId: `ntf-${seq}` });
      }
      touch(c);
      return present(user, c);
    },
    bulkAssign(auth: string | null, body: { caseIds: string[]; assigneeId: string }) {
      const user = principal(auth);
      require(user, PERMISSIONS.caseBulk);
      const assignee = findUser(body.assigneeId);
      if (!assignee)
        throw new MockHttpError(400, 'Unknown assignee', [
          { field: 'assigneeId', message: 'Unknown user' },
        ]);
      let updated = 0;
      const failed: string[] = [];
      for (const id of body.caseIds) {
        try {
          const c = getCase(user, id);
          if (!canAssignCase(user, c)) throw new Error('forbidden');
          c.assigneeId = assignee.id;
          c.assigneeName = assignee.displayName;
          addActivity(c.id, user, 'ASSIGNED', { toValue: assignee.displayName });
          touch(c);
          updated++;
        } catch {
          failed.push(id);
        }
      }
      return { updated, failed };
    },
    activities(auth: string | null, id: string) {
      const user = principal(auth);
      const c = getCase(user, id);
      return data.activities
        .filter((a) => a.caseId === c.id)
        .sort((a, b) => compare(b.createdAt, a.createdAt));
    },
    comment(auth: string | null, id: string, body: { body: string; internal: boolean }) {
      const user = principal(auth);
      require(user, PERMISSIONS.caseComment);
      const c = getCase(user, id);
      if (!body.body?.trim())
        throw new MockHttpError(400, 'Validation failed', [{ field: 'body', message: 'Required' }]);
      const a = addActivity(c.id, user, 'COMMENT', {
        message: body.body.trim(),
        internal: !!body.internal,
      });
      touch(c);
      return a;
    },

    // ── documents ───────────────────────────────────────────────────────────
    caseDocuments(auth: string | null, id: string) {
      const user = principal(auth);
      const c = getCase(user, id);
      return data.documents
        .filter((d) => d.caseId === c.id)
        .sort((a, b) => compare(b.uploadedAt, a.uploadedAt));
    },
    uploadDocument(
      auth: string | null,
      id: string,
      file: { name: string; type: string; size: number; blob?: Blob },
    ) {
      const user = principal(auth);
      require(user, PERMISSIONS.documentUpload);
      const c = getCase(user, id);
      if (file.size > 10 * 1024 * 1024) throw new MockHttpError(413, 'File too large');
      const doc = {
        id: `doc-${++seq}`,
        caseId: c.id,
        caseNumber: c.caseNumber,
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        uploadedBy: user.displayName,
        uploadedAt: new Date().toISOString(),
      };
      data.documents.push(doc);
      if (file.blob) blobs.set(doc.id, file.blob);
      addActivity(c.id, user, 'DOCUMENT_ADDED', { message: file.name });
      touch(c);
      return doc;
    },
    searchDocuments(auth: string | null, q: { q?: string; page: number; size: number }) {
      const user = principal(auth);
      require(user, PERMISSIONS.documentDownload);
      const visible = new Set(data.cases.filter((c) => canSeeCase(user, c)).map((c) => c.id));
      const term = q.q?.toLowerCase();
      const list = data.documents
        .filter(
          (d) =>
            visible.has(d.caseId) &&
            (!term ||
              d.fileName.toLowerCase().includes(term) ||
              d.caseNumber?.toLowerCase().includes(term)),
        )
        .sort((a, b) => compare(b.uploadedAt, a.uploadedAt));
      return paginate(list, q.page, q.size);
    },
    downloadDocument(auth: string | null, docId: string) {
      const user = principal(auth);
      require(user, PERMISSIONS.documentDownload);
      const doc = data.documents.find((d) => d.id === docId);
      if (!doc) throw new MockHttpError(404, 'Document not found');
      getCase(user, doc.caseId);
      return {
        doc,
        blob:
          blobs.get(doc.id) ??
          new Blob([`Mock content for ${doc.fileName}`], { type: 'text/plain' }),
      };
    },

    // ── customers ───────────────────────────────────────────────────────────
    searchCustomers(
      auth: string | null,
      q: {
        q?: string;
        status?: string[];
        segment?: string[];
        page: number;
        size: number;
        sort?: string;
      },
    ) {
      const user = principal(auth);
      require(user, PERMISSIONS.customerRead);
      const term = q.q?.trim().toLowerCase();
      let list = data.customers;
      if (term)
        list = list.filter(
          (c) =>
            c.name.toLowerCase().includes(term) ||
            c.customerNumber.toLowerCase().includes(term) ||
            c.email.toLowerCase().includes(term),
        );
      if (q.status?.length) list = list.filter((c) => q.status!.includes(c.status));
      if (q.segment?.length) list = list.filter((c) => q.segment!.includes(c.segment));
      const [field = 'name', dir = 'asc'] = (q.sort ?? 'name,asc').split(',');
      const key = (
        ['name', 'customerNumber', 'createdAt', 'status'].includes(field) ? field : 'name'
      ) as keyof Customer;
      list = [...list].sort((a, b) => (dir === 'desc' ? -1 : 1) * compare(a[key], b[key]));
      const page = paginate(list, q.page, q.size);
      return { ...page, content: page.content.map((c) => maskCustomer(user, c)) };
    },
    getCustomer(auth: string | null, id: string) {
      const user = principal(auth);
      require(user, PERMISSIONS.customerRead);
      const c = data.customers.find((x) => x.id === id);
      if (!c) throw new MockHttpError(404, 'Customer not found');
      return maskCustomer(user, c);
    },

    // ── tasks & notifications ───────────────────────────────────────────────
    myTasks(auth: string | null, status?: string[]) {
      const user = principal(auth);
      return data.tasks
        .filter((t) => t.assigneeId === user.id && (!status?.length || status.includes(t.status)))
        .map(({ assigneeId: _a, ...t }) => t);
    },
    updateTask(auth: string | null, id: string, status: 'OPEN' | 'IN_PROGRESS' | 'DONE') {
      const user = principal(auth);
      const task = data.tasks.find((t) => t.id === id && t.assigneeId === user.id);
      if (!task) throw new MockHttpError(404, 'Task not found');
      task.status = status;
      live.emit({ type: 'task.updated', taskId: id });
      const { assigneeId: _a, ...rest } = task;
      return rest;
    },
    notifications(auth: string | null) {
      const user = principal(auth);
      return data.notifications
        .filter((n) => n.userId === user.id)
        .sort((a, b) => compare(b.createdAt, a.createdAt))
        .map(({ userId: _u, ...n }) => n);
    },
    markRead(auth: string | null, id?: string) {
      const user = principal(auth);
      for (const n of data.notifications)
        if (n.userId === user.id && (!id || n.id === id)) n.read = true;
    },

    // ── dashboard & directory ───────────────────────────────────────────────
    dashboard(auth: string | null, teamId?: string) {
      const user = principal(auth);
      require(user, PERMISSIONS.dashboardRead);
      const now = Date.now();
      const day = 24 * 3_600_000;
      const scoped = data.cases
        .filter((c) => canSeeCase(user, c) && (!teamId || c.teamId === teamId))
        .map(refreshSla);
      const open = scoped.filter((c) => CASE_STATUS_META[c.status].open);
      const resolved = scoped.filter((c) => c.resolvedAt);
      const resolvedToday = resolved.filter(
        (c) => now - new Date(c.resolvedAt!).getTime() < day,
      ).length;
      const avg = resolved.length
        ? resolved.reduce(
            (s, c) => s + (new Date(c.resolvedAt!).getTime() - new Date(c.createdAt).getTime()),
            0,
          ) /
          resolved.length /
          3_600_000
        : 0;
      const trend = Array.from({ length: 14 }, (_, i) => {
        const start = new Date(now - (13 - i) * day);
        start.setUTCHours(0, 0, 0, 0);
        const end = start.getTime() + day;
        const inDay = (iso: string | null | undefined) =>
          !!iso && new Date(iso).getTime() >= start.getTime() && new Date(iso).getTime() < end;
        return {
          date: start.toISOString().slice(0, 10),
          created: scoped.filter((c) => inDay(c.createdAt)).length,
          resolved: scoped.filter((c) => inDay(c.resolvedAt)).length,
        };
      });
      const count = <K extends string>(keys: readonly K[], get: (c: CaseDetail) => K) =>
        keys.map((key) => ({ key, count: open.filter((c) => get(c) === key).length }));
      const kpi = (value: number, factor: number) => ({
        value: Math.round(value * 10) / 10,
        previous: Math.round(value * factor * 10) / 10,
      });
      return {
        openCases: kpi(open.length, 0.92),
        slaAtRisk: kpi(open.filter((c) => c.slaState === 'AT_RISK').length, 1.2),
        slaBreached: kpi(open.filter((c) => c.slaState === 'BREACHED').length, 0.85),
        resolvedToday: kpi(resolvedToday, 0.9),
        avgResolutionHours: kpi(avg, 1.08),
        csat: { value: 0.87, previous: 0.84 },
        trend,
        byStatus: count(
          ['NEW', 'IN_PROGRESS', 'PENDING_CUSTOMER', 'ESCALATED'] as const,
          (c) => c.status as 'NEW',
        ),
        byPriority: count(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const, (c) => c.priority),
        attention: open
          .sort((a, b) => urgencyScore(b) - urgencyScore(a))
          .slice(0, 6)
          .map(summary),
      };
    },
    users(auth: string | null, teamId?: string) {
      principal(auth);
      return data.users
        .filter((u) => !teamId || u.teams.some((t) => t.id === teamId))
        .map((u) => ({
          id: u.id,
          displayName: u.displayName,
          teamIds: u.teams.map((t) => t.id),
          roles: u.roles,
          openCases: data.cases.filter(
            (c) => c.assigneeId === u.id && CASE_STATUS_META[c.status].open,
          ).length,
        }));
    },
    teams(auth: string | null) {
      principal(auth);
      return data.teams.map((t) => {
        const open = data.cases.filter((c) => c.teamId === t.id && CASE_STATUS_META[c.status].open);
        const members = data.users.filter(
          (u) => u.roles.includes('AGENT') && u.teams.some((x) => x.id === t.id),
        ).length;
        return {
          ...t,
          openCases: open.length,
          unassigned: open.filter((c) => !c.assigneeId).length,
          members,
          capacity: members * 12,
        };
      });
    },
  };
}

export type MockBackend = ReturnType<typeof createMockBackend>;
