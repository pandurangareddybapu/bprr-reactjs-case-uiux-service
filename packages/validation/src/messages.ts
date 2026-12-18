/**
 * Zod issues carry *message keys* (optionally with `|param` suffixes) instead of
 * English text, so web and mobile translate them with @cm/localization.
 * Example: `validation.tooShort|5` → t('validation.tooShort', { min: 5 }).
 */
export const msg = {
  required: 'validation.required',
  email: 'validation.email',
  phone: 'validation.phone',
  invalid: 'validation.invalid',
  tooShort: (min: number) => `validation.tooShort|${min}`,
  tooLong: (max: number) => `validation.tooLong|${max}`,
} as const;

export interface ValidationMessage {
  key: string;
  params?: Record<string, number | string>;
}

export function parseValidationMessage(message: string | undefined): ValidationMessage | undefined {
  if (!message) return undefined;
  const [key, param] = message.split('|');
  if (!key) return undefined;
  if (param === undefined) return { key };
  if (key === 'validation.tooShort') return { key, params: { min: Number(param) } };
  if (key === 'validation.tooLong') return { key, params: { max: Number(param) } };
  return { key, params: { value: param } };
}
