#!/usr/bin/env node
/**
 * CycloneDX 1.5 SBOM for the resolved dependency tree (no extra tooling needed).
 * Output: sbom/cyclonedx.json. Re-run whenever the lockfile changes.
 */
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { installedPackages, loadPolicy, productionClosure } from './licenses.mjs';
import { ROOT, readJson } from './workspace.mjs';

const policy = loadPolicy();
const root = readJson(join(ROOT, 'package.json'));
const installed = installedPackages().filter(
  (p) => !policy.ignoreScopes.some((s) => p.name.startsWith(`${s}/`)),
);
const prod = productionClosure(installed);
const purl = (p) =>
  `pkg:npm/${p.name.startsWith('@') ? `%40${p.name.slice(1)}` : p.name}@${p.version}`;
const spdx = (l) =>
  /\s(OR|AND)\s/.test(l) ? [{ expression: l }] : l === 'UNKNOWN' ? [] : [{ license: { id: l } }];

const bom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  serialNumber: `urn:uuid:${randomUUID()}`,
  version: 1,
  metadata: {
    timestamp: new Date().toISOString(),
    tools: { components: [{ type: 'application', name: 'cm-generate-sbom', version: '1.0.0' }] },
    component: {
      type: 'application',
      name: root.name,
      version: root.version,
      'bom-ref': root.name,
    },
    properties: [
      {
        name: 'cm:lockfile-sha256',
        value: createHash('sha256')
          .update(readFileSync(join(ROOT, 'pnpm-lock.yaml')))
          .digest('hex'),
      },
    ],
  },
  components: installed
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => ({
      type: 'library',
      'bom-ref': purl(p),
      name: p.name,
      version: p.version,
      purl: purl(p),
      scope: prod.has(`${p.name}@${p.version}`) ? 'required' : 'optional',
      licenses: spdx(p.license),
    })),
};
mkdirSync(join(ROOT, 'sbom'), { recursive: true });
writeFileSync(join(ROOT, 'sbom/cyclonedx.json'), `${JSON.stringify(bom, null, 2)}\n`);
console.log(
  `✔ SBOM written to sbom/cyclonedx.json (${bom.components.length} components, ${bom.components.filter((c) => c.scope === 'required').length} required).`,
);
