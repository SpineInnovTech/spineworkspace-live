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
  assert.equal(byId['platform-console'].source, 'apps/admin');
  assert.equal(byId.workbench.source, 'apps/web');
  assert.equal(byId['platform-console'].authority, 'operator');
  assert.equal(byId.monitor.source, 'apps/monitor');
  assert.equal(byId.monitor.authority, 'operator');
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

test('source layouts retain distinct authority, and the operator apps share one operator check', async () => {
  const [customer, operator, monitor] = await Promise.all([
    readFile(path.join(root, 'apps/platform/app/(shell)/layout.tsx'), 'utf8'),
    readFile(path.join(root, 'apps/admin/src/app/(console)/layout.tsx'), 'utf8'),
    readFile(path.join(root, 'apps/monitor/src/app/(monitor)/layout.tsx'), 'utf8'),
  ]);
  assert.match(customer, /await getViewer\(/);
  assert.match(customer, /operatorConsoleNavigation\(process\.env\.PLATFORM_CONSOLE_URL\)/);
  assert.doesNotMatch(customer, /CONTROL_NAV_GROUP/);
  // The legacy Control Board left Platform (ADR-2026-11-26-04).
  await assert.rejects(readFile(path.join(root, 'apps/platform/app/(control)/layout.tsx'), 'utf8'));
  for (const layout of [operator, monitor]) {
    assert.match(layout, /@spineworkspace\/operator-auth\/server-session/);
    assert.match(layout, /await resolveOperatorForPage\(/);
    assert.match(layout, /if \(!resolution\.ok\)/);
  }
});
