import { queryKeys, type UploadPart } from '@cm/api-client';
import type {
  AssignRequest,
  CommentRequest,
  CreateCaseRequest,
  TransitionRequest,
  UpdateCaseRequest,
} from '@cm/api-contracts';
import type { CaseDetail, TaskStatus } from '@cm/domain';
import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useApi } from './context';

/**
 * All cache invalidation lives here (one place per the architecture guide):
 * a mutation updates the detail cache with the server response, then
 * invalidates the lists/dashboards that could be affected.
 */
function afterCaseChange(qc: QueryClient, updated: CaseDetail) {
  qc.setQueryData(queryKeys.cases.detail(updated.id), updated);
  void qc.invalidateQueries({ queryKey: queryKeys.cases.lists() });
  void qc.invalidateQueries({ queryKey: queryKeys.cases.activities(updated.id) });
  void qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
  void qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
}

export function useCreateCase() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCaseRequest) => api.cases.create(body),
    onSuccess: (created) => afterCaseChange(qc, created),
  });
}

export function useUpdateCase(id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ body, version }: { body: UpdateCaseRequest; version?: number }) =>
      api.cases.update(id, body, version),
    onSuccess: (updated) => afterCaseChange(qc, updated),
  });
}

export function useTransitionCase(id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TransitionRequest) => api.cases.transition(id, body),
    onSuccess: (updated) => afterCaseChange(qc, updated),
  });
}

export function useAssignCase(id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AssignRequest) => api.cases.assign(id, body),
    onSuccess: (updated) => {
      afterCaseChange(qc, updated);
      void qc.invalidateQueries({ queryKey: ['directory'] });
    },
  });
}

export function useBulkAssign() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.cases.bulkAssign,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.cases.all });
      void qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      void qc.invalidateQueries({ queryKey: ['directory'] });
    },
  });
}

export function useAddComment(caseId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CommentRequest) => api.cases.comment(caseId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.cases.activities(caseId) }),
  });
}

export function useUploadDocument(caseId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, fileName }: { file: UploadPart; fileName?: string }) =>
      api.cases.upload(caseId, file, fileName),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.cases.documents(caseId) });
      void qc.invalidateQueries({ queryKey: queryKeys.cases.detail(caseId) });
      void qc.invalidateQueries({ queryKey: queryKeys.cases.activities(caseId) });
      void qc.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
  });
}

export function useUpdateTask() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      api.tasks.update(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tasks.all }),
  });
}

export function useMarkNotificationRead() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id?: string) =>
      id ? api.notifications.markRead(id) : api.notifications.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });
}
