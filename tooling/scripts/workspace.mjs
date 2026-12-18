import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** All workspace packages: { name, dir, pkg, kind: 'app' | 'package' | 'tooling' }. */
export function workspacePackages() {
  const out = [];
  for (const [folder, kind] of [
    ['apps', 'app'],
    ['packages', 'package'],
    ['tooling', 'tooling'],
  ]) {
    const base = join(ROOT, folder);
    if (!existsSync(base)) continue;
    for (const name of readdirSync(base)) {
      const file = join(base, name, 'package.json');
      if (existsSync(file))
        out.push({ name: readJson(file).name, dir: join(base, name), pkg: readJson(file), kind });
    }
  }
  return out;
}

export function walk(dir, exts = ['.ts', '.tsx']) {
  const files = [];
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'generated', '.expo'].includes(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) files.push(full);
  }
  return files;
}
