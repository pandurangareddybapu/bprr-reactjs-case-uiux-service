export type QueryValue =
  string | number | boolean | null | undefined | readonly (string | number | boolean)[];

/**
 * Builds a query string. Arrays become repeated keys (`status=A&status=B`), matching
 * Spring's default binding; empty values are dropped.
 */
export function toQueryString(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      for (const item of value) search.append(key, String(item));
    } else {
      search.append(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}
