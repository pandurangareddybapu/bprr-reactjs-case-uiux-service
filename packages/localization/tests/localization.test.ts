import { describe, expect, it } from 'vitest';
import {
  catalogs,
  createFormatters,
  createTranslator,
  resolveLocale,
  type MessageKey,
} from '../src';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'string' ? [`${prefix}${k}`] : keys(v as object, `${prefix}${k}.`),
  );
}

describe('translator', () => {
  it('translates and interpolates', () => {
    const t = createTranslator('en');
    expect(t('cases.created', { caseNumber: 'CM-1001' })).toBe('Case CM-1001 created');
    expect(createTranslator('es')('enums.priority.HIGH')).toBe('Alta');
  });

  it('every locale has exactly the source keys and keeps placeholders', () => {
    const source = keys(catalogs.en).sort();
    for (const [locale, messages] of Object.entries(catalogs)) {
      expect(keys(messages).sort(), locale).toEqual(source);
    }
    const t = createTranslator('es');
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const key of source) {
      expect(placeholders(t(key as MessageKey)), key).toEqual(
        placeholders(createTranslator('en')(key as MessageKey)),
      );
    }
  });

  it('resolves locales from browser/device preferences', () => {
    expect(resolveLocale(['es-MX', 'en'])).toBe('es');
    expect(resolveLocale(['fr-FR'])).toBe('en');
    expect(resolveLocale(undefined)).toBe('en');
  });
});

describe('formatters', () => {
  it('formats relative times and percentages', () => {
    const f = createFormatters('en', 'UTC');
    const now = new Date('2026-12-18T12:00:00Z');
    expect(f.relative('2026-12-18T10:00:00Z', now)).toBe('2 hours ago');
    expect(f.relative('2026-12-19T12:00:00Z', now)).toBe('tomorrow');
    expect(f.percent(0.873)).toBe('87%');
    expect(f.date('2026-12-18T10:00:00Z')).toBe('18 Dec 2026');
  });
});
