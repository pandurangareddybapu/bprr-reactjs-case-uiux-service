import { describe, expect, it, vi } from 'vitest';
import {
  debounce,
  formatBytes,
  formatDurationShort,
  initials,
  maskEmail,
  maskPhone,
  redact,
  toQueryString,
  toTitleCase,
} from '../src';

describe('formatting', () => {
  it('formats bytes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(-1)).toBe('—');
  });
  it('formats durations and names', () => {
    expect(formatDurationShort(26 * 3_600_000)).toBe('1d 2h');
    expect(formatDurationShort(-(3 * 3_600_000 + 5 * 60_000))).toBe('3h 5m');
    expect(initials('Asha  Rao Kumar')).toBe('AR');
    expect(toTitleCase('PENDING_CUSTOMER')).toBe('Pending Customer');
  });
});

describe('masking', () => {
  it('masks email and phone', () => {
    expect(maskEmail('asha.rao@example.com')).toBe('as••••••@example.com');
    expect(maskPhone('+1 (555) 010-1234')).toBe('•••••••1234');
  });
  it('redacts sensitive keys deeply', () => {
    expect(redact({ user: { email: 'a@b.c', name: 'A' }, accessToken: 'x' })).toEqual({
      user: { email: '[REDACTED]', name: 'A' },
      accessToken: '[REDACTED]',
    });
  });
});

describe('query strings', () => {
  it('repeats array keys and drops empty values', () => {
    expect(toQueryString({ page: 0, status: ['NEW', 'ESCALATED'], q: '', x: undefined })).toBe(
      '?page=0&status=NEW&status=ESCALATED',
    );
    expect(toQueryString({})).toBe('');
  });
});

describe('debounce', () => {
  it('only fires the last call', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d('a');
    d('b');
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
    vi.useRealTimers();
  });
});
