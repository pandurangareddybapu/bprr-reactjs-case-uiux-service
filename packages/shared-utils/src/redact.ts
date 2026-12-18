const SENSITIVE_KEYS =
  /pass(word)?|secret|token|authorization|cookie|email|phone|dateOfBirth|ssn|national/i;

/**
 * Returns a deep copy with sensitive values replaced. Use before sending anything
 * to logs or telemetry — tokens and personal data must never reach diagnostics.
 */
export function redact<T>(value: T, depth = 0): T {
  if (depth > 6 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1)) as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = SENSITIVE_KEYS.test(k) ? '[REDACTED]' : redact(v, depth + 1);
  }
  return out as T;
}
