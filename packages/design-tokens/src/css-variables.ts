import { radius, spacing } from './spacing';
import type { Theme } from './semantic';
import { typeScale } from './typography';

function kebab(s: string): string {
  return s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

/**
 * Flattens a theme into CSS custom properties (`--cm-color-primary`, `--cm-tone-danger-fg`, …)
 * so plain CSS, third-party widgets and print styles can follow the same tokens as MUI.
 */
export function toCssVariables(theme: Theme, prefix = 'cm'): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(theme.colors)) vars[`--${prefix}-color-${kebab(k)}`] = v;
  for (const [tone, c] of Object.entries(theme.tones)) {
    for (const [k, v] of Object.entries(c)) vars[`--${prefix}-tone-${tone}-${kebab(k)}`] = v;
  }
  for (const [k, v] of Object.entries(spacing)) vars[`--${prefix}-space-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(radius)) vars[`--${prefix}-radius-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(typeScale)) {
    vars[`--${prefix}-font-${kebab(k)}-size`] = `${v.fontSize}px`;
    vars[`--${prefix}-font-${kebab(k)}-line-height`] = `${v.lineHeight}px`;
  }
  return vars;
}

export function toCssText(theme: Theme, selector = ':root', prefix = 'cm'): string {
  const body = Object.entries(toCssVariables(theme, prefix))
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}
