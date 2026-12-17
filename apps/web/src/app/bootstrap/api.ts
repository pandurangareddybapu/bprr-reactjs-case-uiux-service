import {
  createApi,
  createLiveEmitter,
  createSseLiveUpdates,
  createWebTransport,
  type LiveUpdates,
} from '@cm/api-client';
import { config } from './config';

/** Web uses the BFF transport: HttpOnly cookie session + CSRF header; no bearer tokens in JS. */
export function createWebApi() {
  return createApi(createWebTransport({ baseUrl: config.apiBaseUrl, timeoutMs: 20_000 }));
}

export function createLiveUpdates(mockLive?: LiveUpdates): LiveUpdates {
  if (mockLive) return mockLive;
  return config.liveEventsUrl ? createSseLiveUpdates(config.liveEventsUrl) : createLiveEmitter();
}
