/**
 * Display masking for sensitive personal data. Masking is presentation-only:
 * the backend decides what a user may receive; these helpers keep data that
 * *was* received from being shown in full where policy says it should not be.
 */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return maskMiddle(email);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'•'.repeat(Math.max(3, local.length - visible.length))}@${domain}`;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return '•'.repeat(digits.length);
  return `${'•'.repeat(digits.length - 4)}${digits.slice(-4)}`;
}

export function maskMiddle(value: string, visibleStart = 2, visibleEnd = 2): string {
  if (value.length <= visibleStart + visibleEnd) return '•'.repeat(value.length);
  return (
    value.slice(0, visibleStart) +
    '•'.repeat(value.length - visibleStart - visibleEnd) +
    value.slice(value.length - visibleEnd)
  );
}

/** Masks all but the year of an ISO date: "1988-04-12" → "••••-••-•• (1988)". */
export function maskDate(isoDate: string): string {
  const year = isoDate.slice(0, 4);
  return `••••-••-•• (${year})`;
}
