import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rm, writeFile, mkdir, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { exportDesignSystem, verifyDistribution } from './export.mjs';

const canonical = path.resolve(import.meta.dirname, '../../packages/design-system');
async function fixture() {
  const root = await mkdtemp(path.join(tmpdir(), 'spine-ds-'));
  const repositoryRoot = path.join(root, 'repo');
  const source = path.join(repositoryRoot, 'packages/design-system');
  await mkdir(source, { recursive: true });
  for (const file of ['src', 'fonts', 'README.md', 'package.json']) await cp(path.join(canonical, file), path.join(source, file), { recursive: true });
  await writeFile(path.join(repositoryRoot, '.gitignore'), '.env*\n');
  const git = (...args) => execFileSync('git', args, { cwd: repositoryRoot, encoding: 'utf8' }).trim();
  git('init', '-q'); git('config', 'user.name', 'Source fixture'); git('config', 'user.email', 'fixture@example.invalid');
  const commit = () => { git('add', '.'); git('commit', '-qm', 'Fixture source'); return git('rev-parse', 'HEAD'); };
  const sourceCommit = commit();
  return { root, repositoryRoot, source, sourceCommit, commit, output: path.join(root, 'package') };
}
async function withFixture(run) { const f = await fixture(); try { await run(f); } finally { await rm(f.root, { recursive: true, force: true }); } }
const options = (f) => ({ repositoryRoot: f.repositoryRoot, output: f.output });

test('exports committed source, CSS, fonts and both public assets with verifiable provenance', () => withFixture(async (f) => {
  const result = await exportDesignSystem(options(f));
  assert.ok(result.files > 100);
  assert.equal(result.sourceCommit, f.sourceCommit);
  const manifest = JSON.parse(await readFile(path.join(f.output, 'package.json'), 'utf8'));
  assert.equal(manifest.exports['./styles.css'], './src/foundation/tokens.css');
  assert.equal(manifest.exports['./primitives'].import, './src/primitives.ts');
  assert.equal(manifest.private, true);
  assert.equal((await verifyDistribution(f.output)).ok, true);
  assert.equal(manifest.spineSource.commit, f.sourceCommit);
  assert.deepEqual(manifest.spinePublicAssets, {
    'src/assets/logo-primary.svg': '/logo-primary.svg',
    'src/assets/spine-logo-mark.png': '/images/spine-logo-mark.png',
  });
  await writeFile(path.join(f.output, 'src/foundation/tokens.css'), 'tampered');
  assert.equal((await verifyDistribution(f.output)).ok, false);
}));

test('ignored credentials never enter an export; source bytes come from the committed tree', () => withFixture(async (f) => {
  await writeFile(path.join(f.source, 'src/.env.local'), 'TEST_SECRET=do-not-distribute');
  await exportDesignSystem(options(f));
  await assert.rejects(() => readFile(path.join(f.output, 'src/.env.local')), /ENOENT/);
  const provenance = JSON.parse(await readFile(path.join(f.output, 'spine-source.json'), 'utf8'));
  assert.ok(!Object.keys(provenance.hashes).some((name) => name.includes('.env')));
}));

test('rejects a caller-supplied commit identity, dirty source and nonignored untracked files', () => withFixture(async (f) => {
  await assert.rejects(() => exportDesignSystem({ ...options(f), sourceCommit: 'a'.repeat(40) }), /commit|override/i);
  await writeFile(path.join(f.source, 'src/new-file.ts'), 'export const pending = true;');
  await assert.rejects(() => exportDesignSystem(options(f)), /Commit canonical/);
  await rm(path.join(f.source, 'src/new-file.ts'));
  await writeFile(path.join(f.source, 'src/index.ts'), 'dirty');
  await assert.rejects(() => exportDesignSystem(options(f)), /Commit canonical/);
}));

test('never overwrites a destination, writes inside source or follows tracked symlinks', () => withFixture(async (f) => {
  await mkdir(f.output); await writeFile(path.join(f.output, 'keep.txt'), 'existing');
  await assert.rejects(() => exportDesignSystem(options(f)), /empty|exists/);
  await assert.rejects(() => exportDesignSystem({ repositoryRoot: f.repositoryRoot, output: path.join(f.source, 'generated') }), /source/);
  await rm(f.output, { recursive: true });
  await rm(path.join(f.source, 'README.md'));
  await symlink('/etc/passwd', path.join(f.source, 'README.md')); f.commit();
  await assert.rejects(() => exportDesignSystem(options(f)), /Symlink/);
}));

test('verification rejects additions, missing files and unsafe provenance paths', () => withFixture(async (f) => {
  await exportDesignSystem(options(f));
  await writeFile(path.join(f.output, 'untracked.txt'), 'extra');
  assert.equal((await verifyDistribution(f.output)).ok, false);
  await rm(path.join(f.output, 'untracked.txt')); await rm(path.join(f.output, 'src/index.ts'));
  assert.equal((await verifyDistribution(f.output)).ok, false);
  const provenance = JSON.parse(await readFile(path.join(f.output, 'spine-source.json'), 'utf8'));
  provenance.hashes['../outside'] = 'a'.repeat(64);
  await writeFile(path.join(f.output, 'spine-source.json'), JSON.stringify(provenance));
  assert.equal((await verifyDistribution(f.output)).ok, false);
}));

test('verification binds manifest identity and public asset mounts to provenance', () => withFixture(async (f) => {
  await exportDesignSystem(options(f));
  const manifestPath = path.join(f.output, 'package.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  manifest.spineSource.commit = 'b'.repeat(40);
  const bytes = JSON.stringify(manifest);
  await writeFile(manifestPath, bytes);
  const provenancePath = path.join(f.output, 'spine-source.json');
  const provenance = JSON.parse(await readFile(provenancePath, 'utf8'));
  provenance.hashes['package.json'] = createHash('sha256').update(bytes).digest('hex');
  await writeFile(provenancePath, JSON.stringify(provenance));
  assert.equal((await verifyDistribution(f.output)).ok, false);
}));
