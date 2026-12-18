import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFormatters, type Formatters } from './formatters';
import { createTranslator, DEFAULT_LOCALE, type Locale, type Translate } from './translator';

interface I18nValue {
  locale: Locale;
  t: Translate;
  format: Formatters;
}

const I18nContext = createContext<I18nValue | null>(null);

/** Platform-neutral React binding: works in React DOM and React Native alike. */
export function I18nProvider({
  locale,
  timeZone,
  children,
}: {
  locale: Locale;
  timeZone?: string;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ locale, t: createTranslator(locale), format: createFormatters(locale, timeZone) }),
    [locale, timeZone],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

const fallback: I18nValue = {
  locale: DEFAULT_LOCALE,
  t: createTranslator(DEFAULT_LOCALE),
  format: createFormatters(DEFAULT_LOCALE),
};

export function useI18n(): I18nValue {
  return useContext(I18nContext) ?? fallback;
}

export function useT(): Translate {
  return useI18n().t;
}

export function useFormat(): Formatters {
  return useI18n().format;
}
