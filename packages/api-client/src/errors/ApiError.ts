import type { FieldErrorDto, ProblemDetail } from '@cm/api-contracts';

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'conflict'
  | 'validation'
  | 'tooLarge'
  | 'server'
  | 'unknown';

/** Message keys (in @cm/localization) for user-safe error text. */
export const ERROR_MESSAGE_KEYS: Record<ApiErrorKind, string> = {
  network: 'errors.network',
  timeout: 'errors.timeout',
  aborted: 'errors.generic',
  unauthorized: 'errors.unauthorized',
  forbidden: 'errors.forbidden',
  notFound: 'errors.notFound',
  conflict: 'errors.conflict',
  validation: 'errors.validation',
  tooLarge: 'documents.tooLarge',
  server: 'errors.server',
  unknown: 'errors.generic',
};

/**
 * Normalised error thrown by every transport. UI code shows `messageKey`
 * (translated) and `correlationId` — never raw server messages or stack traces.
 */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;
  readonly problem: ProblemDetail | undefined;
  readonly correlationId: string | undefined;

  constructor(
    kind: ApiErrorKind,
    options: {
      status?: number;
      problem?: ProblemDetail;
      correlationId?: string;
      cause?: unknown;
    } = {},
  ) {
    super(options.problem?.title ?? kind, { cause: options.cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options.status;
    this.problem = options.problem;
    this.correlationId = options.correlationId ?? options.problem?.correlationId;
  }

  get messageKey(): string {
    return ERROR_MESSAGE_KEYS[this.kind];
  }

  get fieldErrors(): FieldErrorDto[] {
    return this.problem?.errors ?? [];
  }

  /** Whether an automatic retry could help (TanStack Query retry policy). */
  get retryable(): boolean {
    return (
      this.kind === 'network' ||
      this.kind === 'timeout' ||
      (this.kind === 'server' && this.status !== 501)
    );
  }
}

export function kindFromStatus(status: number): ApiErrorKind {
  if (status === 400 || status === 422) return 'validation';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'notFound';
  if (status === 409 || status === 412) return 'conflict';
  if (status === 413) return 'tooLarge';
  if (status >= 500) return 'server';
  return 'unknown';
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Converts anything thrown into an ApiError (for consistent UI handling). */
export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof Error && error.name === 'AbortError')
    return new ApiError('aborted', { cause: error });
  if (error instanceof TypeError) return new ApiError('network', { cause: error });
  return new ApiError('unknown', { cause: error });
}
