/** Human-friendly file size (1 KB = 1024 bytes). */
export function formatBytes(bytes: number, fractionDigits = 1): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${unit === 0 ? value : value.toFixed(fractionDigits)} ${units[unit]}`;
}

/** Initials for avatars: "Asha Rao" → "AR". */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** Splits a duration into whole hours/minutes, keeping the sign. */
export function splitDuration(ms: number): {
  negative: boolean;
  days: number;
  hours: number;
  minutes: number;
} {
  const negative = ms < 0;
  const totalMinutes = Math.floor(Math.abs(ms) / 60_000);
  return {
    negative,
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
  };
}

/** Compact duration such as "2d 4h", "3h 12m" or "45m". */
export function formatDurationShort(ms: number): string {
  const { days, hours, minutes } = splitDuration(ms);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(' ');
}
