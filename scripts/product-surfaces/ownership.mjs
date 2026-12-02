import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const expected = {
  'headless-platform': ['services', 'shared-platform'],
  platform: ['apps/platform', 'tenant-workspace'],
  'platform-console': ['apps/admin', 'operator'],
  'agentic-home': ['apps/agentic-home', 'membership-projection'], // ADR-2026-11-26-05; Monitor is a section of Admin
  'spine-fabric': ['apps/spine-fabric', 'membership-projection'], // ADR-2026-12-02-02
  workbench: ['apps/web', 'membership-projection'],
  identity: ['services/gateway', 'shared-platform'],
  'design-system': ['packages/design-system', 'none'],
  marketing: ['apps/marketing', 'public'],
  documentation: ['apps/docs', 'public'],
};

/** Checks architectural declarations, not runtime authorization or deployment readiness. */
export function validateOwnership(manifest) {
  const errors = [];
  if (manifest?.schemaVersion !== 1 || !Array.isArray(manifest.surfaces)) return ['Invalid surface manifest'];
  const ids = new Set(), sources = new Set();
  for (const surface of manifest.surfaces) {
    if (!surface || !expected[surface.id]) { errors.push('Unknown surface'); continue; }
    if (ids.has(surface.id) || sources.has(surface.source)) errors.push(`Duplicate owner: ${surface.id}`);
    ids.add(surface.id); sources.add(surface.source);
    const [source, authority] = expected[surface.id];
    if (surface.source !== source || surface.authority !== authority) errors.push(`Conflicting owner or authority: ${surface.id}`);
    if (!Array.isArray(surface.owns) || !surface.owns.length) errors.push(`Missing responsibility: ${surface.id}`);
  }
  for (const id of Object.keys(expected)) if (!ids.has(id)) errors.push(`Missing surface: ${id}`);
  const ds = manifest.designSystem;
  if (ds?.package !== '@spineworkspace/design-system' ||
    JSON.stringify(ds.editableSources) !== JSON.stringify(['packages/design-system']) ||
    ds.presentationEntry !== '@spineworkspace/design-system/primitives') errors.push('Design system must have one canonical implementation');
  const customer = manifest.surfaces.find((surface) => surface?.id === 'platform');
  if (customer?.operatorHandoff?.credentialTransfer !== false || customer?.operatorHandoff?.unconfigured !== 'hidden') errors.push('Operator handoff must not transfer authority');
  const console = manifest.surfaces.find((surface) => surface?.id === 'platform-console');
  if (console?.customerContent !== 'requires separate tenant-scoped support grant') errors.push('Customer content requires a separate support grant');
  if (!Array.isArray(manifest.prototypes) || manifest.prototypes.some((p) => p.canonicalAuthority !== false)) errors.push('Prototype authority conflicts with the shared platform');
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const manifest = JSON.parse(await readFile(new URL('../../config/product-surfaces.json', import.meta.url), 'utf8'));
  const errors = validateOwnership(manifest);
  console.log(JSON.stringify({ ok: errors.length === 0, errors }, null, 2));
  if (errors.length) process.exitCode = 1;
}
