import type {
  ActivityDto,
  CaseDetailDto,
  CaseSummaryDto,
  CustomerDto,
  DashboardSummaryDto,
  DocumentMetadataDto,
  NotificationDto,
  TaskDto,
  TeamDto,
  TeamWorkloadDto,
  UserDto,
  UserSummaryDto,
} from '@cm/api-contracts';

export type {
  ActivityType,
  CaseCategory,
  CaseStatus,
  Channel,
  CustomerSegment,
  CustomerStatus,
  NotificationType,
  Page,
  Priority,
  RiskRating,
  Role,
  SlaState,
  TaskStatus,
} from '@cm/api-contracts';

export {
  CASE_CATEGORIES,
  CASE_STATUSES,
  CHANNELS,
  CUSTOMER_SEGMENTS,
  CUSTOMER_STATUSES,
  PRIORITIES,
  ROLES,
  SLA_STATES,
  TASK_STATUSES,
} from '@cm/api-contracts';

/** Domain aliases: the UI talks about "cases", not DTOs. */
export type CaseSummary = CaseSummaryDto;
export type CaseDetail = CaseDetailDto;
export type Activity = ActivityDto;
export type CaseDocument = DocumentMetadataDto;
export type Customer = CustomerDto;
export type Task = TaskDto;
export type AppNotification = NotificationDto;
export type Team = TeamDto;
export type TeamWorkload = TeamWorkloadDto;
export type User = UserDto;
export type UserSummary = UserSummaryDto;
export type DashboardSummary = DashboardSummaryDto;

/**
 * Semantic tone for status presentation. Mirrors `Tone` in @cm/design-tokens;
 * declared here so the domain stays free of any styling dependency.
 */
export type StatusTone =
  'neutral' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'danger';
