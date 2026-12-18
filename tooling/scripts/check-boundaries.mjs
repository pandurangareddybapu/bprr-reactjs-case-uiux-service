#!/usr/bin/env node
/**
 * Architecture boundary check (complements the ESLint rules):
 *  1. Platform-neutral packages import no React Native / DOM / MUI / Expo modules.
 *  2. ui-web never imports React Native; ui-native never imports DOM/MUI.
 *  3. Packages never import from apps/.
 *  4. No deep imports into another package's private files (@cm/x/src/...).
 *  5. Every @cm/* import is declared in the importing package's package.json.
 *  6. The internal package graph is acyclic.
 */
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { ROOT, walk, workspacePackages } from './workspace.mjs';

const NEUTRAL = [
  '@cm/api-contracts',
  '@cm/api-client',
  '@cm/auth-core',
  '@cm/domain',
  '@cm/validation',
  '@cm/query',
  '@cm/state',
  '@cm/design-tokens',
  '@cm/localization',
  '@cm/shared-utils',
  '@cm/testing',
];
const DOM_OR_MUI =
  /^(react-dom|@mui\/|@emotion\/|lucide-react$|recharts|@tanstack\/react-table|@tanstack\/react-virtual)/;
const NATIVE = /^(react-native|expo|@expo\/|lucide-react-native|@react-native)/;
const IMPORT_RE =
  /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)/g;

const problems = [];
const packages = workspacePackages();
const graph = new Map();

for (const p of packages) {
  if (p.kind === 'tooling') continue;
  const declared = new Set([
    ...Object.keys(p.pkg.dependencies ?? {}),
    ...Object.keys(p.pkg.devDependencies ?? {}),
    ...Object.keys(p.pkg.peerDependencies ?? {}),
  ]);
  const edges = new Set();
  const srcDirs = p.kind === 'app' ? [`${p.dir}/src`, `${p.dir}/app`] : [`${p.dir}/src`];
  for (const file of srcDirs.flatMap((d) => walk(d))) {
    const isTest = /\.test\.tsx?$|\/tests?\//.test(file);
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(IMPORT_RE)) {
      const spec = m[1] ?? m[2] ?? m[3];
      const where = `${relative(ROOT, file)} → ${spec}`;
      if (spec.includes('/apps/') || /^(\.\.\/)+apps\//.test(spec))
        problems.push(`[apps-import] ${where}`);
      if (/^@cm\/[^/]+\/src(\/|$)/.test(spec)) problems.push(`[deep-import] ${where}`);
      if (NEUTRAL.includes(p.name) && !isTest && (DOM_OR_MUI.test(spec) || NATIVE.test(spec)))
        problems.push(`[platform-leak] ${p.name} must stay platform-neutral: ${where}`);
      if (p.name === '@cm/ui-web' && (NATIVE.test(spec) || spec === '@cm/ui-native'))
        problems.push(`[platform-leak] ${where}`);
      if (p.name === '@cm/ui-native' && (DOM_OR_MUI.test(spec) || spec === '@cm/ui-web'))
        problems.push(`[platform-leak] ${where}`);
      if (p.name === '@cm/web' && (NATIVE.test(spec) || spec === '@cm/ui-native'))
        problems.push(`[platform-leak] ${where}`);
      if (p.name === '@cm/mobile' && (DOM_OR_MUI.test(spec) || spec === '@cm/ui-web'))
        problems.push(`[platform-leak] ${where}`);
      const internal = spec.match(/^(@cm\/[^/]+)/)?.[1];
      if (internal && internal !== p.name) {
        if (!declared.has(internal))
          problems.push(
            `[undeclared] ${p.name} imports ${internal} without declaring it: ${where}`,
          );
        if (!isTest) edges.add(internal);
      }
    }
  }
  graph.set(p.name, edges);
}

// Cycle detection (DFS).
const state = new Map();
const stack = [];
function visit(node) {
  if (state.get(node) === 'done') return;
  if (state.get(node) === 'active') {
    problems.push(`[cycle] ${[...stack.slice(stack.indexOf(node)), node].join(' → ')}`);
    return;
  }
  state.set(node, 'active');
  stack.push(node);
  for (const next of graph.get(node) ?? []) visit(next);
  stack.pop();
  state.set(node, 'done');
}
for (const node of graph.keys()) visit(node);

if (problems.length) {
  console.error(`✖ ${problems.length} boundary violation(s):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(
  `✔ Package boundaries OK (${graph.size} packages, ${[...graph.values()].reduce((n, e) => n + e.size, 0)} internal edges, no cycles).`,
);
