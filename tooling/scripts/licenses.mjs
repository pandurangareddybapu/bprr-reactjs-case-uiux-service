import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson, workspacePackages } from './workspace.mjs';

/** Normalises package.json licence fields (string, object, array, SPDX expressions). */
export function licenseOf(pkg) {
  let l = pkg.license ?? pkg.licenses;
  if (Array.isArray(l)) l = l.map((x) => (typeof x === 'string' ? x : x.type)).join(' OR ');
  if (l && typeof l === 'object') l = l.type;
  return typeof l === 'string' && l.trim() ? l.trim() : 'UNKNOWN';
}

/** Every installed third-party package (hoisted and nested), deduplicated by name@version. */
export function installedPackages() {
  const seen = new Map();
  const scan = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
      if (entry.startsWith('.')) continue;
      if (entry.startsWith('@')) {
        for (const sub of readdirSync(join(dir, entry))) visit(join(dir, entry, sub));
      } else visit(join(dir, entry));
    }
  };
  const visit = (pkgDir) => {
    const file = join(pkgDir, 'package.json');
    if (!existsSync(file)) return;
    let pkg;
    try {
      pkg = JSON.parse(readFileSync(file, 'utf8'));
    } catch {
      return;
    }
    if (!pkg.name || !pkg.version) return;
    const key = `${pkg.name}@${pkg.version}`;
    if (!seen.has(key))
      seen.set(key, {
        name: pkg.name,
        version: pkg.version,
        license: licenseOf(pkg),
        dir: pkgDir,
        pkg,
      });
    scan(join(pkgDir, 'node_modules'));
  };
  scan(join(ROOT, 'node_modules'));
  for (const ws of workspacePackages()) scan(join(ws.dir, 'node_modules'));
  return [...seen.values()];
}

/**
 * Production dependency closure of the shippable apps (web + mobile), following
 * `dependencies` and non-optional peers from each app through workspace packages.
 */
export function productionClosure(installed) {
  const byName = new Map();
  for (const p of installed) (byName.get(p.name) ?? byName.set(p.name, []).get(p.name)).push(p);
  const workspace = new Map(workspacePackages().map((w) => [w.name, w.pkg]));
  const prod = new Set();
  const queue = [];
  for (const app of ['@cm/web', '@cm/mobile'])
    queue.push(...Object.keys(workspace.get(app)?.dependencies ?? {}));
  while (queue.length) {
    const name = queue.pop();
    if (workspace.has(name)) {
      if (prod.has(name)) continue;
      prod.add(name);
      queue.push(
        ...Object.keys(workspace.get(name).dependencies ?? {}),
        ...Object.keys(workspace.get(name).peerDependencies ?? {}),
      );
      continue;
    }
    for (const p of byName.get(name) ?? []) {
      const key = `${p.name}@${p.version}`;
      if (prod.has(key)) continue;
      prod.add(key);
      const optionalPeers = p.pkg.peerDependenciesMeta ?? {};
      queue.push(
        ...Object.keys(p.pkg.dependencies ?? {}),
        ...Object.keys(p.pkg.optionalDependencies ?? {}),
        ...Object.keys(p.pkg.peerDependencies ?? {}).filter((x) => !optionalPeers[x]?.optional),
      );
    }
  }
  return prod;
}

export function loadPolicy() {
  return readJson(join(ROOT, 'tooling/license-policy.json'));
}

/** Classifies an SPDX expression. OR → any allowed alternative suffices; AND → all must pass. */
export function classify(license, policy) {
  const clean = license.replace(/[()]/g, '').trim();
  if (clean.includes(' OR ')) {
    const parts = clean.split(' OR ').map((x) => classify(x, policy));
    return parts.includes('allowed')
      ? 'allowed'
      : parts.includes('review')
        ? 'review'
        : parts.includes('denied')
          ? 'denied'
          : 'unknown';
  }
  if (clean.includes(' AND ')) {
    const parts = clean.split(' AND ').map((x) => classify(x, policy));
    return parts.includes('denied')
      ? 'denied'
      : parts.includes('unknown')
        ? 'unknown'
        : parts.includes('review')
          ? 'review'
          : 'allowed';
  }
  if (policy.allowed.includes(clean)) return 'allowed';
  if (policy.review.includes(clean)) return 'review';
  if (policy.denied.some((d) => clean.startsWith(d)) || /GPL/.test(clean)) return 'denied';
  return 'unknown';
}
