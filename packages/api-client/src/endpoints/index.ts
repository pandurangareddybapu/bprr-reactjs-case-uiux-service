import type {
  AssignRequest,
  BulkAssignRequest,
  BulkResult,
  CaseDetailDto,
  CasePageDto,
  CommentRequest,
  CreateCaseRequest,
  CustomerDto,
  CustomerPageDto,
  DashboardSummaryDto,
  DocumentMetadataDto,
  DocumentPageDto,
  LoginRequest,
  NotificationDto,
  SessionResponse,
  TaskDto,
  TaskStatus,
  TeamWorkloadDto,
  TransitionRequest,
  UpdateCaseRequest,
  UserDto,
  UserSummaryDto,
  ActivityDto,
  CustomerSegment,
  CustomerStatus,
} from '@cm/api-contracts';
import { toSortParam, type CaseSearchCriteria } from '@cm/domain';
import { sessionResponseSchema, userResponseSchema } from '@cm/validation';
import { ApiError } from '../errors';
import type { Transport } from '../transport';

export interface CustomerSearchCriteria {
  q?: string;
  status?: CustomerStatus[];
  segment?: CustomerSegment[];
  page: number;
  size: number;
  sort?: string;
}

/** Minimal file description accepted for multipart upload on any platform. */
export type UploadPart = Blob | { uri: string; name: string; type: string };

function caseQuery(c: Partial<CaseSearchCriteria>) {
  return {
    q: c.q,
    status: c.status,
    priority: c.priority,
    category: c.category,
    slaState: c.slaState,
    assigneeId: c.assigneeId,
    teamId: c.teamId,
    customerId: c.customerId,
    unassigned: c.unassigned,
    page: c.page,
    size: c.size,
    sort: toSortParam(c.sort),
  };
}

function validated<T>(
  schema: { safeParse(v: unknown): { success: boolean } },
  value: T,
  what: string,
): T {
  if (!schema.safeParse(value).success) {
    throw new ApiError('server', { problem: { title: `Malformed ${what} response`, status: 502 } });
  }
  return value;
}

/** Typed endpoint functions over any transport. Mirrors the OpenAPI operations. */
export function createApi(t: Transport) {
  const get = async <T>(
    path: string,
    query?: Parameters<Transport['request']>[0]['query'],
    signal?: AbortSignal,
  ) => (await t.request<T>({ method: 'GET', path, query, signal })).data;
  const send = async <T>(
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    headers?: Record<string, string>,
  ) =>
    (
      await t.request<T>({
        method,
        path,
        body,
        headers,
        responseType: method === 'DELETE' ? 'none' : 'json',
      })
    ).data;

  return {
    session: {
      me: async (signal?: AbortSignal) =>
        validated(userResponseSchema, await get<UserDto>('/me', undefined, signal), 'user'),
      create: async (body: LoginRequest) =>
        validated(
          sessionResponseSchema,
          await send<SessionResponse>('POST', '/auth/session', body),
          'session',
        ),
      destroy: () => send<void>('DELETE', '/auth/session'),
    },
    cases: {
      search: (c: Partial<CaseSearchCriteria>, signal?: AbortSignal) =>
        get<CasePageDto>('/cases', caseQuery(c), signal),
      get: (id: string, signal?: AbortSignal) =>
        get<CaseDetailDto>(`/cases/${encodeURIComponent(id)}`, undefined, signal),
      create: (body: CreateCaseRequest) => send<CaseDetailDto>('POST', '/cases', body),
      update: (id: string, body: UpdateCaseRequest, version?: number) =>
        send<CaseDetailDto>(
          'PATCH',
          `/cases/${encodeURIComponent(id)}`,
          body,
          version !== undefined ? { 'If-Match': String(version) } : undefined,
        ),
      transition: (id: string, body: TransitionRequest) =>
        send<CaseDetailDto>('POST', `/cases/${encodeURIComponent(id)}/transitions`, body),
      assign: (id: string, body: AssignRequest) =>
        send<CaseDetailDto>('PUT', `/cases/${encodeURIComponent(id)}/assignment`, body),
      bulkAssign: (body: BulkAssignRequest) =>
        send<BulkResult>('POST', '/cases/bulk-assignment', body),
      activities: (id: string, signal?: AbortSignal) =>
        get<ActivityDto[]>(`/cases/${encodeURIComponent(id)}/activities`, undefined, signal),
      comment: (id: string, body: CommentRequest) =>
        send<ActivityDto>('POST', `/cases/${encodeURIComponent(id)}/comments`, body),
      documents: (id: string, signal?: AbortSignal) =>
        get<DocumentMetadataDto[]>(`/cases/${encodeURIComponent(id)}/documents`, undefined, signal),
      upload: async (id: string, file: UploadPart, fileName?: string) => {
        const form = new FormData();
        // React Native's FormData accepts { uri, name, type }; browsers accept Blob/File.
        form.append('file', file as Blob, fileName ?? ('name' in file ? file.name : 'upload'));
        return (
          await t.request<DocumentMetadataDto>({
            method: 'POST',
            path: `/cases/${encodeURIComponent(id)}/documents`,
            body: form,
            timeoutMs: 120_000,
          })
        ).data;
      },
      exportCsv: async (c: Partial<CaseSearchCriteria>) =>
        (
          await t.request<string>({
            method: 'GET',
            path: '/cases/export',
            query: caseQuery(c),
            responseType: 'text',
          })
        ).data,
    },
    documents: {
      search: (c: { q?: string; page: number; size: number }, signal?: AbortSignal) =>
        get<DocumentPageDto>('/documents', c, signal),
      download: async (id: string) =>
        (
          await t.request<Blob>({
            method: 'GET',
            path: `/documents/${encodeURIComponent(id)}/content`,
            responseType: 'blob',
            timeoutMs: 120_000,
          })
        ).data,
      /** Absolute URL for native download managers (they add the bearer header). */
      contentUrl: (id: string) => `${t.baseUrl}/documents/${encodeURIComponent(id)}/content`,
    },
    customers: {
      search: (c: CustomerSearchCriteria, signal?: AbortSignal) =>
        get<CustomerPageDto>('/customers', { ...c }, signal),
      get: (id: string, signal?: AbortSignal) =>
        get<CustomerDto>(`/customers/${encodeURIComponent(id)}`, undefined, signal),
    },
    tasks: {
      mine: (status?: TaskStatus[], signal?: AbortSignal) =>
        get<TaskDto[]>('/tasks', { status }, signal),
      update: (id: string, status: TaskStatus) =>
        send<TaskDto>('PATCH', `/tasks/${encodeURIComponent(id)}`, { status }),
    },
    notifications: {
      list: (signal?: AbortSignal) => get<NotificationDto[]>('/notifications', undefined, signal),
      markRead: (id: string) => send<void>('POST', `/notifications/${encodeURIComponent(id)}/read`),
      markAllRead: () => send<void>('POST', '/notifications/read-all'),
    },
    dashboard: {
      summary: (teamId?: string, signal?: AbortSignal) =>
        get<DashboardSummaryDto>('/dashboard/summary', { teamId }, signal),
    },
    directory: {
      users: (teamId?: string, signal?: AbortSignal) =>
        get<UserSummaryDto[]>('/users', { teamId }, signal),
      teams: (signal?: AbortSignal) => get<TeamWorkloadDto[]>('/teams', undefined, signal),
    },
  };
}

export type CaseManagementApi = ReturnType<typeof createApi>;
