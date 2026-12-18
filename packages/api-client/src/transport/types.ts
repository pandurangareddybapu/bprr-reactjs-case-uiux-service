import type { QueryValue } from '@cm/shared-utils';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HttpRequest {
  method: HttpMethod;
  /** Path relative to the API base URL, e.g. `/cases/123`. */
  path: string;
  query?: Record<string, QueryValue>;
  /** JSON-serialisable body, or FormData for multipart uploads. */
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  responseType?: 'json' | 'text' | 'blob' | 'none';
  timeoutMs?: number;
}

export interface HttpResponse<T> {
  status: number;
  headers: Headers;
  data: T;
}

export interface Transport {
  readonly baseUrl: string;
  request<T>(req: HttpRequest): Promise<HttpResponse<T>>;
}

export interface TransportLogger {
  debug?(event: string, details: Record<string, unknown>): void;
  error?(event: string, details: Record<string, unknown>): void;
}

export type FetchLike = (input: string, init: RequestInit) => Promise<Response>;
