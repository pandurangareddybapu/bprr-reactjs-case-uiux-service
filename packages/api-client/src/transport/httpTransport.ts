import { problemDetailSchema } from '@cm/validation';
import { createCorrelationId, redact, toQueryString } from '@cm/shared-utils';
import { ApiError, kindFromStatus } from '../errors';
import type { FetchLike, HttpRequest, HttpResponse, Transport, TransportLogger } from './types';

export const CORRELATION_HEADER = 'X-Correlation-ID';
export const DEFAULT_TIMEOUT_MS = 20_000;

export interface HttpTransportConfig {
  baseUrl: string;
  fetch?: FetchLike;
  timeoutMs?: number;
  credentials?: RequestCredentials;
  defaultHeaders?: Record<string, string>;
  /** Adds auth headers (bearer token, CSRF) right before sending. */
  decorate?: (req: HttpRequest, headers: Headers) => Promise<void> | void;
  /**
   * Called once on 401. Return true if the session was renewed and the request
   * should be retried; false to surface `unauthorized` (expired-session UX).
   */
  onUnauthorized?: () => Promise<boolean>;
  logger?: TransportLogger;
}

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

async function readProblem(response: Response) {
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('json')) return undefined;
  try {
    const parsed = problemDetailSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Fetch-based transport shared by web and native. Responsibilities: base URL,
 * timeouts + cancellation, correlation IDs, JSON/multipart encoding, RFC 9457
 * error normalisation and a single 401 → refresh → retry cycle.
 */
export function createHttpTransport(config: HttpTransportConfig): Transport {
  const fetchImpl: FetchLike = config.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const baseUrl = config.baseUrl.replace(/\/$/, '');

  async function send<T>(req: HttpRequest, attempt: number): Promise<HttpResponse<T>> {
    const correlationId = createCorrelationId();
    const headers = new Headers(config.defaultHeaders);
    headers.set('Accept', req.responseType === 'blob' ? '*/*' : 'application/json');
    headers.set(CORRELATION_HEADER, correlationId);
    for (const [k, v] of Object.entries(req.headers ?? {})) headers.set(k, v);

    let body: BodyInit | undefined;
    if (req.body !== undefined) {
      if (isFormData(req.body)) {
        body = req.body; // the runtime sets the multipart boundary
      } else {
        headers.set('Content-Type', 'application/json');
        body = JSON.stringify(req.body);
      }
    }
    await config.decorate?.(req, headers);

    const controller = new AbortController();
    const timeoutMs = req.timeoutMs ?? config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const onAbort = () => controller.abort();
    req.signal?.addEventListener('abort', onAbort, { once: true });

    const url = `${baseUrl}${req.path}${req.query ? toQueryString(req.query) : ''}`;
    let response: Response;
    try {
      response = await fetchImpl(url, {
        method: req.method,
        headers,
        body,
        credentials: config.credentials ?? 'same-origin',
        signal: controller.signal,
      });
    } catch (cause) {
      if (timedOut) throw new ApiError('timeout', { correlationId, cause });
      if (req.signal?.aborted) throw new ApiError('aborted', { correlationId, cause });
      config.logger?.error?.('http.network_error', {
        method: req.method,
        path: req.path,
        correlationId,
      });
      throw new ApiError('network', { correlationId, cause });
    } finally {
      clearTimeout(timer);
      req.signal?.removeEventListener('abort', onAbort);
    }

    if (response.status === 401 && attempt === 0 && config.onUnauthorized) {
      if (await config.onUnauthorized()) return send<T>(req, attempt + 1);
    }

    if (!response.ok) {
      const problem = await readProblem(response);
      const serverCorrelation =
        response.headers.get(CORRELATION_HEADER) ?? problem?.correlationId ?? correlationId;
      // Log only non-sensitive metadata; never bodies or tokens.
      config.logger?.error?.(
        'http.error',
        redact({
          method: req.method,
          path: req.path,
          status: response.status,
          correlationId: serverCorrelation,
        }),
      );
      throw new ApiError(kindFromStatus(response.status), {
        status: response.status,
        problem,
        correlationId: serverCorrelation,
      });
    }

    let data: unknown = undefined;
    const responseType = req.responseType ?? 'json';
    if (response.status !== 204 && responseType !== 'none') {
      if (responseType === 'blob') data = await response.blob();
      else if (responseType === 'text') data = await response.text();
      else {
        const text = await response.text();
        data = text ? JSON.parse(text) : undefined;
      }
    }
    config.logger?.debug?.('http.ok', {
      method: req.method,
      path: req.path,
      status: response.status,
      correlationId,
    });
    return { status: response.status, headers: response.headers, data: data as T };
  }

  return { baseUrl, request: (req) => send(req, 0) };
}
