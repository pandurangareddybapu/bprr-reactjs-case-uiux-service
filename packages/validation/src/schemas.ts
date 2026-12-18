import {
  CASE_CATEGORIES,
  CASE_STATUSES,
  CHANNELS,
  CUSTOMER_SEGMENTS,
  CUSTOMER_STATUSES,
  PRIORITIES,
  ROLES,
  SLA_STATES,
  TASK_STATUSES,
  TRANSITIONS_REQUIRING_COMMENT,
  type CaseStatus,
} from '@cm/domain';
import { z } from 'zod';
import { msg } from './messages';

const trimmed = () => z.string().trim();
const requiredText = (min: number, max: number) =>
  trimmed()
    .min(1, { error: msg.required })
    .min(min, { error: msg.tooShort(min) })
    .max(max, { error: msg.tooLong(max) });

export const caseStatusSchema = z.enum(CASE_STATUSES);
export const prioritySchema = z.enum(PRIORITIES);
export const caseCategorySchema = z.enum(CASE_CATEGORIES);
export const channelSchema = z.enum(CHANNELS);
export const slaStateSchema = z.enum(SLA_STATES);
export const customerStatusSchema = z.enum(CUSTOMER_STATUSES);
export const customerSegmentSchema = z.enum(CUSTOMER_SEGMENTS);
export const taskStatusSchema = z.enum(TASK_STATUSES);
export const roleSchema = z.enum(ROLES);

// ── Forms ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  username: trimmed()
    .min(1, { error: msg.required })
    .max(64, { error: msg.tooLong(64) }),
  password: z
    .string()
    .min(1, { error: msg.required })
    .max(256, { error: msg.tooLong(256) }),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const createCaseSchema = z.object({
  title: requiredText(5, 120),
  description: requiredText(10, 4000),
  priority: prioritySchema,
  category: caseCategorySchema,
  channel: channelSchema,
  customerId: trimmed().min(1, { error: msg.required }),
  teamId: trimmed().min(1, { error: msg.required }),
  assigneeId: z.string().nullable().optional(),
  tags: z.array(trimmed().min(1).max(32)).max(10).default([]),
});
export type CreateCaseForm = z.input<typeof createCaseSchema>;
export type CreateCasePayload = z.output<typeof createCaseSchema>;

export const updateCaseSchema = createCaseSchema
  .pick({ title: true, description: true, priority: true, category: true, tags: true })
  .partial();

export const commentSchema = z.object({
  body: requiredText(1, 4000),
  internal: z.boolean().default(false),
});
export type CommentForm = z.input<typeof commentSchema>;

/** Status change; some targets require a reason (see TRANSITIONS_REQUIRING_COMMENT). */
export const transitionSchema = z
  .object({
    targetStatus: caseStatusSchema,
    comment: trimmed()
      .max(2000, { error: msg.tooLong(2000) })
      .optional(),
  })
  .superRefine((value, ctx) => {
    if (TRANSITIONS_REQUIRING_COMMENT.has(value.targetStatus as CaseStatus) && !value.comment) {
      ctx.addIssue({ code: 'custom', path: ['comment'], message: msg.required });
    }
  });
export type TransitionForm = z.input<typeof transitionSchema>;

export const assignSchema = z.object({
  teamId: trimmed().min(1, { error: msg.required }),
  assigneeId: z.string().nullable(),
});
export type AssignForm = z.infer<typeof assignSchema>;

export const bulkAssignSchema = z.object({
  caseIds: z.array(z.string()).min(1).max(100),
  assigneeId: trimmed().min(1, { error: msg.required }),
});

export const savedViewNameSchema = requiredText(2, 40);

// ── Search params (untrusted URL input) ──────────────────────────────────────

const csv = <T extends z.ZodType>(item: T) =>
  z.preprocess((v) => {
    if (v === undefined || v === null || v === '') return undefined;
    const list = Array.isArray(v) ? v : String(v).split(',');
    return list.filter(Boolean);
  }, z.array(item).optional());

/** Parses web URL search params into criteria; unknown or malformed values are dropped. */
export const caseSearchParamsSchema = z.object({
  q: trimmed().max(200).optional().catch(undefined),
  status: csv(caseStatusSchema).catch(undefined),
  priority: csv(prioritySchema).catch(undefined),
  category: csv(caseCategorySchema).catch(undefined),
  slaState: csv(slaStateSchema).catch(undefined),
  assigneeId: z.string().max(64).optional().catch(undefined),
  teamId: z.string().max(64).optional().catch(undefined),
  unassigned: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional()
    .catch(undefined),
  page: z.coerce.number().int().min(0).max(10_000).catch(0),
  size: z.coerce.number().int().min(1).max(100).catch(25),
  sort: z.string().max(40).optional().catch(undefined),
});
export type CaseSearchParams = z.infer<typeof caseSearchParamsSchema>;

// ── Critical API responses (untrusted input at the boundary) ─────────────────

export const userResponseSchema = z.object({
  id: z.string().min(1),
  username: z.string(),
  displayName: z.string(),
  email: z.string(),
  roles: z.array(roleSchema),
  permissions: z.array(z.string()),
  teams: z.array(z.object({ id: z.string(), name: z.string() })),
});

export const sessionResponseSchema = z.object({
  user: userResponseSchema,
  accessToken: z.string().optional(),
  expiresAt: z.string(),
});

export const problemDetailSchema = z.object({
  type: z.string().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  correlationId: z.string().optional(),
  errors: z.array(z.object({ field: z.string(), message: z.string() })).optional(),
});
