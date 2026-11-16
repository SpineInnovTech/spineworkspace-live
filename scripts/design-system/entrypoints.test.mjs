import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '../../packages/design-system');
const source = (file) => readFile(path.join(root, 'src', file), 'utf8');

test('keeps legacy root compatibility and exposes a separate presentation entry point', async () => {
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.exports['./primitives'].import, './src/primitives.ts');
  assert.equal(pkg.exports['./legacy'].import, './src/legacy.ts');
  assert.match(await source('index.ts'), /export \* from ["']\.\/primitives["']/);
  assert.match(await source('index.ts'), /export \* from ["']\.\/legacy["']/);
  for (const symbol of ['AppShell', 'AppSidebar', 'UserMenu', 'CommandSearch', 'DemoBanner', 'PlatformFeatures']) {
    assert.ok((await source('legacy.ts')).includes(symbol), symbol);
    assert.ok(!(await source('primitives.ts')).includes(`{ ${symbol} }`), symbol);
  }
});

test('Next transpiles the installed package identity rather than an export subpath', async () => {
  const configuration = (await import('../../apps/platform-console/next.config.mjs')).default;
  assert.ok(configuration.transpilePackages.includes('@spineworkspace/design-system'));
  assert.ok(!configuration.transpilePackages.includes('@spineworkspace/design-system/primitives'));
});

test('the presentation dependency graph has no Next routing or application execution', async () => {
  const visited = new Set();
  async function visit(file) {
    if (visited.has(file)) return;
    visited.add(file);
    const content = await readFile(file, 'utf8');
    assert.doesNotMatch(content, /\bfetch\s*\(|next\/(?:navigation|link|image|font)|\/api\/ai\/chat|persistSelectedTools/, file);
    for (const match of content.matchAll(/(?:from\s*|import\s*)["'](\.[^"']+)["']/g)) {
      const base = path.resolve(path.dirname(file), match[1]);
      let next;
      for (const suffix of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
        try { if ((await stat(base + suffix)).isFile()) { next = base + suffix; break; } } catch {}
      }
      assert.ok(next, `Unresolved ${match[1]} in ${file}`);
      await visit(next);
    }
  }
  await visit(path.join(root, 'src/primitives.ts'));
  assert.ok(visited.size > 70);
});
