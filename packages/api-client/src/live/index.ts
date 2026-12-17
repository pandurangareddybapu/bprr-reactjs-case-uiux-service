/** Server-pushed change events (SSE/WebSocket on web, push + foreground SSE on mobile). */
export type LiveEvent =
  | { type: 'case.updated'; caseId: string }
  | { type: 'case.created'; caseId: string }
  | { type: 'notification.created'; notificationId: string }
  | { type: 'task.updated'; taskId: string };

export interface LiveUpdates {
  subscribe(listener: (event: LiveEvent) => void): () => void;
}

/** A simple in-process emitter; also the basis of the mock backend's live feed. */
export function createLiveEmitter(): LiveUpdates & { emit(event: LiveEvent): void } {
  const listeners = new Set<(event: LiveEvent) => void>();
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    emit(event) {
      for (const l of listeners) l(event);
    },
  };
}

/** Browser Server-Sent Events adapter. Reconnects automatically (EventSource semantics). */
export function createSseLiveUpdates(url: string): LiveUpdates {
  return {
    subscribe(listener) {
      const Source = (globalThis as { EventSource?: typeof EventSource }).EventSource;
      if (!Source) return () => undefined;
      const source = new Source(url, { withCredentials: true });
      source.onmessage = (e) => {
        try {
          listener(JSON.parse(String(e.data)) as LiveEvent);
        } catch {
          /* ignore malformed events */
        }
      };
      return () => source.close();
    },
  };
}
