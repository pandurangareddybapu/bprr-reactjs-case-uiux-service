#!/usr/bin/env node
/**
 * Exports the shared design tokens as W3C Design Tokens (DTCG) JSON, the format
 * Penpot imports (Tokens panel → Import). Designers and code share one source of truth:
 *   packages/design-tokens/src  →  packages/design-tokens/penpot/tokens.json
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runnerImport } from 'vite';
import { ROOT } from './workspace.mjs';

const { module: t } = await runnerImport(join(ROOT, 'packages/design-tokens/src/index.ts'));

const color = (value) => ({ $type: 'color', $value: value });
const dim = (px) => ({ $type: 'dimension', $value: `${px}px` });
const mapObj = (obj, fn) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v, k)]));

const themeSet = (theme) => ({
  color: mapObj(theme.colors, (v) => color(v.slice(0, 7))),
  tone: mapObj(theme.tones, (tone) => mapObj(tone, (v) => color(v))),
  chart: Object.fromEntries(theme.chart.map((c, i) => [`series-${i + 1}`, color(c)])),
});

const core = {
  palette: mapObj(t.palette, (ramp) =>
    typeof ramp === 'string' ? color(ramp) : mapObj(ramp, (v) => color(v)),
  ),
  spacing: mapObj(t.spacing, (v) => dim(v)),
  radius: mapObj(t.radius, (v) => ({ $type: 'borderRadius', $value: `${v}px` })),
  typography: mapObj(t.typeScale, (s) => ({
    $type: 'typography',
    $value: {
      fontFamily: t.fontFamily.sans,
      fontSize: `${s.fontSize}px`,
      lineHeight: `${s.lineHeight}px`,
      fontWeight: s.fontWeight,
      letterSpacing: `${s.letterSpacing ?? 0}px`,
    },
  })),
  breakpoint: mapObj(t.breakpoints, (v) => dim(v)),
  layout: mapObj(t.layout, (v) => dim(v)),
  focus: { width: dim(t.focusRing.width), offset: dim(t.focusRing.offset) },
  shadow: mapObj(t.elevation, (e) => ({ $type: 'shadow', $value: e.css })),
};

const tokens = {
  core,
  light: themeSet(t.lightTheme),
  dark: themeSet(t.darkTheme),
  $themes: [
    { name: 'Light', selectedTokenSets: { core: 'enabled', light: 'enabled' } },
    { name: 'Dark', selectedTokenSets: { core: 'enabled', dark: 'enabled' } },
  ],
  $metadata: { tokenSetOrder: ['core', 'light', 'dark'], source: '@cm/design-tokens' },
};

const out = join(ROOT, 'packages/design-tokens/penpot');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'tokens.json'), `${JSON.stringify(tokens, null, 2)}\n`);
console.log('✔ Penpot / DTCG tokens written to packages/design-tokens/penpot/tokens.json');
