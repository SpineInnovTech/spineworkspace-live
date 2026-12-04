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
  // Six applications (ADR-2026-11-26-05): Agentic Home is its own app; Monitor is a section of Admin.
  assert.equal(byId['agentic-home'].source, 'apps/agentic-home');
  assert.equal(byId['agentic-home'].authority, 'membership-projection');
  assert.equal(byId['spine-fabric'].source, 'apps/spine-fabric');
  assert.equal(byId['spine-fabric'].authority, 'membership-projection');
  assert.equal(byId.monitor, undefined);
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

test('source layouts retain distinct authority, and Monitor sits behind Admin\'s operator check', async () => {
  const [customer, operator] = await Promise.all([
    readFile(path.join(root, 'apps/platform/app/(shell)/layout.tsx'), 'utf8'),
    readFile(path.join(root, 'apps/admin/src/app/(console)/layout.tsx'), 'utf8'),
  ]);
  // Monitor's pages live under Admin's operator-gated (console) layout (ADR-2026-11-26-05).
  await readFile(path.join(root, 'apps/admin/src/app/(console)/monitor/estate/page.tsx'), 'utf8');
  await assert.rejects(readFile(path.join(root, 'apps/monitor/package.json'), 'utf8'));
  assert.match(customer, /await getViewer\(/);
  assert.match(customer, /operatorConsoleNavigation\(process\.env\.PLATFORM_CONSOLE_URL\)/);
  assert.doesNotMatch(customer, /CONTROL_NAV_GROUP/);
  // The legacy Control Board left Platform (ADR-2026-11-26-04).
  await assert.rejects(readFile(path.join(root, 'apps/platform/app/(control)/layout.tsx'), 'utf8'));
  for (const layout of [operator]) {
    assert.match(layout, /@spineworkspace\/operator-auth\/server-session/);
    assert.match(layout, /await resolveOperatorForPage\(/);
    assert.match(layout, /if \(!resolution\.ok\)/);
  }
});
