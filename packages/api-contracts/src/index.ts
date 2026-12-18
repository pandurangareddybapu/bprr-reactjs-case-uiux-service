/**
 * Public contract surface. `generated/schema.ts` is produced by openapi-typescript
 * from `openapi/case-management.openapi.yaml` — do not edit it by hand; run
 * `pnpm generate:api` after the backend publishes a new spec.
 */
import type { components, operations, paths } from './generated/schema';

export type { components, operations, paths };

type S = components['schemas'];

export type CaseStatus = S['CaseStatus'];
export type Priority = S['Priority'];
export type CaseCategory = S['CaseCategory'];
export type Channel = S['Channel'];
export type SlaState = S['SlaState'];
export type CustomerStatus = S['CustomerStatus'];
export type CustomerSegment = S['CustomerSegment'];
export type RiskRating = S['RiskRating'];
export type TaskStatus = S['TaskStatus'];
export type Role = S['Role'];
export type ActivityType = S['ActivityType'];
export type NotificationType = S['NotificationType'];

export type PageMeta = S['PageMeta'];
export type CaseSummaryDto = S['CaseSummary'];
export type CaseDetailDto = S['CaseDetail'];
export type CasePageDto = S['CasePage'];
export type CreateCaseRequest = S['CreateCaseRequest'];
export type UpdateCaseRequest = S['UpdateCaseRequest'];
export type TransitionRequest = S['TransitionRequest'];
export type AssignRequest = S['AssignRequest'];
export type BulkAssignRequest = S['BulkAssignRequest'];
export type BulkResult = S['BulkResult'];
export type CommentRequest = S['CommentRequest'];
export type ActivityDto = S['Activity'];
export type DocumentMetadataDto = S['DocumentMetadata'];
export type DocumentPageDto = S['DocumentPage'];
export type AddressDto = S['Address'];
export type CustomerDto = S['Customer'];
export type CustomerPageDto = S['CustomerPage'];
export type TaskDto = S['Task'];
export type UpdateTaskRequest = S['UpdateTaskRequest'];
export type NotificationDto = S['Notification'];
export type TeamDto = S['Team'];
export type TeamWorkloadDto = S['TeamWorkload'];
export type UserSummaryDto = S['UserSummary'];
export type UserDto = S['User'];
export type LoginRequest = S['LoginRequest'];
export type SessionResponse = S['SessionResponse'];
export type KpiValue = S['KpiValue'];
export type TrendPoint = S['TrendPoint'];
export type CountByKey = S['CountByKey'];
export type DashboardSummaryDto = S['DashboardSummary'];
export type FieldErrorDto = S['FieldError'];
export type ProblemDetail = S['ProblemDetail'];

/** Spring-style page envelope for any element type. */
export type Page<T> = PageMeta & { content: T[] };

/** Runtime enum values, kept in lock-step with the spec by `tests/contracts.test.ts`. */
export const CASE_STATUSES = [
  'NEW',
  'IN_PROGRESS',
  'PENDING_CUSTOMER',
  'ESCALATED',
  'RESOLVED',
  'CLOSED',
] as const satisfies readonly CaseStatus[];
export const PRIORITIES = [
  'LOW',
  'MEDIUM',
  'HIGH',
  'CRITICAL',
] as const satisfies readonly Priority[];
export const CASE_CATEGORIES = [
  'BILLING',
  'TECHNICAL',
  'COMPLAINT',
  'ACCOUNT',
  'FRAUD',
  'GENERAL',
] as const satisfies readonly CaseCategory[];
export const CHANNELS = [
  'EMAIL',
  'PHONE',
  'WEB',
  'MOBILE',
  'BRANCH',
] as const satisfies readonly Channel[];
export const SLA_STATES = [
  'ON_TRACK',
  'AT_RISK',
  'BREACHED',
  'MET',
  'PAUSED',
] as const satisfies readonly SlaState[];
export const CUSTOMER_STATUSES = [
  'ACTIVE',
  'INACTIVE',
  'SUSPENDED',
] as const satisfies readonly CustomerStatus[];
export const CUSTOMER_SEGMENTS = [
  'RETAIL',
  'BUSINESS',
  'PREMIUM',
] as const satisfies readonly CustomerSegment[];
export const TASK_STATUSES = [
  'OPEN',
  'IN_PROGRESS',
  'DONE',
] as const satisfies readonly TaskStatus[];
export const ROLES = ['AGENT', 'SUPERVISOR', 'AUDITOR', 'ADMIN'] as const satisfies readonly Role[];

export const API_BASE_PATH = '/api/v1';
