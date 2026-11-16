import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { validateOwnership } from './ownership.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const read = async () => JSON.parse(await readFile(path.join(root, 'config/product-surfaces.json'), 'utf8'));

test('keeps headless platform, customer UI, operator Console and Workbench as distinct owners', async () => {
  const manifest = await read();
  assert.deepEqual(validateOwnership(manifest), []);
  const byId = Object.fromEntries(manifest.surfaces.map((surface) => [surface.id, surface]));
  assert.equal(byId['headless-platform'].source, 'services');
  assert.equal(byId.platform.source, 'apps/platform');
  assert.equal(byId['platform-console'].source, 'apps/platform-console');
  assert.equal(byId.workbench.source, 'apps/web');
  assert.equal(byId['platform-console'].authority, 'operator');
  assert.equal(byId.platform.authority, 'tenant-workspace');
});

test('rejects merged UI owners, a second shared implementation and customer operator grants', async () => {
  const merged = await read();
  merged.surfaces.find((s) => s.id === 'platform-console').source = 'apps/platform';
  assert.ok(validateOwnership(merged).length);
  const wrongAuthority = await read();
  wrongAuthority.surfaces.find((s) => s.id === 'platform-console').authority = 'tenant-workspace';
  assert.ok(validateOwnership(wrongAuthority).length);
  const duplicate = await read();
  duplicate.designSystem.editableSources.push('libraries/design-system');
  assert.ok(validateOwnership(duplicate).length);
});

test('source layouts retain distinct authority and legacy operator navigation has no customer groups', async () => {
  const [customer, legacy, operator] = await Promise.all([
    readFile(path.join(root, 'apps/platform/app/(shell)/layout.tsx'), 'utf8'),
    readFile(path.join(root, 'apps/platform/app/(control)/layout.tsx'), 'utf8'),
    readFile(path.join(root, 'apps/platform-console/src/app/(console)/layout.tsx'), 'utf8'),
  ]);
  assert.match(customer, /await getViewer\(/);
  assert.match(customer, /operatorConsoleNavigation\(process\.env\.PLATFORM_CONSOLE_URL\)/);
  assert.doesNotMatch(customer, /CONTROL_NAV_GROUP/);
  assert.match(legacy, /await requirePlatformOwner\(/);
  assert.match(legacy, /groups=\{\[\]\}/);
  assert.doesNotMatch(legacy, /CUSTOMER_NAV_GROUPS/);
  assert.match(operator, /await resolveOperatorForPage\(/);
  assert.match(operator, /if \(!resolution\.ok\)/);
});
