/**
 * RFC 4122 v4-style identifier. Uses `crypto.randomUUID` when the runtime offers it
 * (modern browsers, Node, Hermes with polyfill) and a Math.random fallback otherwise.
 * Used for correlation IDs and client-side draft IDs — never for secrets.
 */
export function createId(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createCorrelationId(prefix = 'cm'): string {
  return `${prefix}-${createId()}`;
}
