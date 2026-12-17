import { en, type Messages } from './locales/en';
import { es } from './locales/es';

export const SUPPORTED_LOCALES = ['en', 'es'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const catalogs: Record<Locale, Messages> = { en, es };

export const localeNames: Record<Locale, string> = { en: 'English', es: 'Español' };

/** Dot-separated paths to every string leaf, e.g. `'cases.title' | 'enums.priority.HIGH'`. */
type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<Messages>;
export type TranslateParams = Record<string, string | number>;
export type Translate = (key: MessageKey, params?: TranslateParams) => string;

function lookup(messages: Messages, key: string): string | undefined {
  let node: unknown = messages;
  for (const part of key.split('.')) {
    if (node === null || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export function interpolate(template: string, params?: TranslateParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/** Creates a translator with English fallback for missing keys. */
export function createTranslator(locale: Locale): Translate {
  const messages = catalogs[locale] ?? en;
  return (key, params) => interpolate(lookup(messages, key) ?? lookup(en, key) ?? key, params);
}

export function isSupportedLocale(value: string | undefined | null): value is Locale {
  return !!value && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/** Picks the best supported locale from a list of BCP-47 tags (e.g. navigator.languages). */
export function resolveLocale(preferred: readonly string[] | undefined): Locale {
  for (const tag of preferred ?? []) {
    const base = tag.toLowerCase().split('-')[0];
    if (isSupportedLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}

export type { Messages };

/**
 * Translates validation messages encoded as `key` or `key|param`
 * (see @cm/validation). Unknown keys are returned verbatim.
 */
export function translateValidationMessage(
  t: Translate,
  message: string | undefined,
): string | undefined {
  if (!message) return undefined;
  const [key, param] = message.split('|');
  if (!key?.includes('.')) return message;
  const params = param === undefined ? undefined : { min: param, max: param, value: param };
  return t(key as MessageKey, params);
}
