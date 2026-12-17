import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CASE_CATEGORIES,
  CASE_STATUSES,
  CHANNELS,
  CUSTOMER_SEGMENTS,
  CUSTOMER_STATUSES,
  PRIORITIES,
  ROLES,
  SLA_STATES,
  TASK_STATUSES,
} from '../src';

const root = resolve(__dirname, '..');
const specPath = join(root, 'openapi/case-management.openapi.yaml');
const generated = readFileSync(join(root, 'src/generated/schema.ts'), 'utf8');

/** Enum members as emitted by openapi-typescript (deterministic, unlike hand-formatted YAML). */
function specEnum(name: string): string[] {
  const match = generated.match(new RegExp(`\\n\\s+${name}:\\s*((?:"[A-Z_]+"\\s*\\|?\\s*)+);`));
  if (!match?.[1]) throw new Error(`enum ${name} not found in generated contracts`);
  return [...match[1].matchAll(/"([A-Z_]+)"/g)].map((m) => m[1]!);
}

describe('OpenAPI contract drift', () => {
  it.each([
    ['CaseStatus', CASE_STATUSES],
    ['Priority', PRIORITIES],
    ['CaseCategory', CASE_CATEGORIES],
    ['Channel', CHANNELS],
    ['SlaState', SLA_STATES],
    ['CustomerStatus', CUSTOMER_STATUSES],
    ['CustomerSegment', CUSTOMER_SEGMENTS],
    ['TaskStatus', TASK_STATUSES],
    ['Role', ROLES],
  ] as const)('runtime %s values match the spec', (name, values) => {
    expect([...values]).toEqual(specEnum(name));
  });

  it('committed generated types are up to date with the spec', () => {
    const out = join(mkdtempSync(join(tmpdir(), 'cm-contracts-')), 'schema.ts');
    const bin = join(root, 'node_modules/.bin/openapi-typescript');
    const fallback = join(root, '../../node_modules/.bin/openapi-typescript');
    let cli = bin;
    try {
      readFileSync(bin);
    } catch {
      cli = fallback;
    }
    execFileSync(cli, [specPath, '-o', out], { stdio: 'pipe' });
    expect(readFileSync(out, 'utf8')).toBe(
      readFileSync(join(root, 'src/generated/schema.ts'), 'utf8'),
    );
  }, 30_000);
});
