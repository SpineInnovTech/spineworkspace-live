import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const repoRoot = path.resolve(import.meta.dirname, '../..');
const sourcePath = 'packages/design-system';
const sourceRepository = 'SpineInnovTech/spineworkspace-live';
const publicAssets = {
  'src/assets/logo-primary.svg': '/logo-primary.svg',
  'src/assets/spine-logo-mark.png': '/images/spine-logo-mark.png',
};
const provenanceName = 'spine-source.json';
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

async function filesBelow(root, prefix = '') {
  const result = [];
  for (const entry of (await readdir(path.join(root, prefix), { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const name = path.posix.join(prefix, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symlink is not distributable: ${name}`);
    if (entry.isDirectory()) result.push(...await filesBelow(root, name));
    else if (entry.isFile()) result.push(name);
  }
  return result;
}

function safeRelative(name) {
  return typeof name === 'string' && name.length > 0 && !name.includes('\\') &&
    !path.posix.isAbsolute(name) && !name.split('/').some((part) => part === '..' || part === '.' || !part);
}

async function physicalTarget(output) {
  let current = path.resolve(output); const suffix = [];
  for (;;) {
    try { return path.resolve(await realpath(current), ...suffix); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      suffix.unshift(path.basename(current));
      const parent = path.dirname(current); if (parent === current) throw error;
      current = parent;
    }
  }
}

/** Creates an explicit, private source package. It never publishes or updates another repository. */
export async function exportDesignSystem({ output, repositoryRoot = repoRoot, sourceCommit: override } = {}) {
  if (!output) throw new Error('An output directory is required');
  if (override !== undefined) throw new Error('Commit identity overrides are not accepted');
  const checkout = await realpath(repositoryRoot);
  const destination = await physicalTarget(output);
  const source = await realpath(path.join(checkout, sourcePath));
  if (destination === source || destination.startsWith(source + path.sep)) throw new Error('Output must be outside the canonical source');
  try { if ((await readdir(destination)).length) throw new Error('Output must be empty; existing files are never overwritten'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const git = (args, encoding = 'utf8') => execFileSync('git', args, { cwd: checkout, encoding, maxBuffer: 32 * 1024 * 1024 });
  const dirty = git(['status', '--porcelain', '--untracked-files=all', '--', sourcePath]).trim();
  if (dirty) throw new Error('Commit canonical source changes before exporting');
  const sourceCommit = git(['rev-parse', 'HEAD']).trim();
  if (!/^[a-f0-9]{40}$/i.test(sourceCommit)) throw new Error('sourceCommit must be a full commit SHA');
  // Enumerate and read immutable Git objects, never ignored or untracked working-tree bytes.
  const entries = new Map();
  for (const record of git(['ls-tree', '-rz', sourceCommit, '--', sourcePath]).split('\0').filter(Boolean)) {
    const tab = record.indexOf('\t');
    const [mode, type, sha] = record.slice(0, tab).split(' ');
    const name = record.slice(tab + 1).slice(sourcePath.length + 1);
    if (!safeRelative(name)) throw new Error(`Unsafe source path: ${name}`);
    const selected = ['package.json', 'README.md', 'LICENSE'].includes(name) || name.startsWith('src/') || name.startsWith('fonts/');
    if (!selected) continue;
    if (mode === '120000') throw new Error(`Symlink is not distributable: ${name}`);
    if (type !== 'blob' || !['100644', '100755'].includes(mode)) throw new Error(`Unsupported source entry: ${name}`);
    const allowed = ['package.json', 'README.md', 'LICENSE'].includes(name) ||
      (name.startsWith('src/') && /\.(?:ts|tsx|css|json|md|svg|png|webp|jpg|jpeg)$/.test(name)) ||
      (name.startsWith('fonts/') && /\.(?:ttf|otf|woff|woff2|txt|md|json)$/.test(name));
    if (!allowed || name.split('/').some((part) => part.startsWith('.'))) throw new Error(`Unapproved distribution file: ${name}`);
    entries.set(name, sha);
  }
  const blob = (name) => {
    if (!entries.has(name)) throw new Error(`Missing committed source: ${name}`);
    return git(['cat-file', 'blob', entries.get(name)], null);
  };
  const manifest = JSON.parse(blob('package.json').toString('utf8'));
  const sourceFiles = [...entries.keys()].filter((name) => name !== 'package.json');
  for (const name of Object.keys(publicAssets)) if (!entries.has(name)) throw new Error(`Missing public asset: ${name}`);
  manifest.private = true;
  manifest.files = ['src', 'fonts', 'README.md', provenanceName, ...(sourceFiles.includes('LICENSE') ? ['LICENSE'] : [])];
  delete manifest.scripts;
  delete manifest.devDependencies;
  delete manifest.publishConfig;
  manifest.peerDependenciesMeta = { ...manifest.peerDependenciesMeta, next: { optional: true } };
  manifest.spineSource = { repository: sourceRepository, path: sourcePath, commit: sourceCommit };
  manifest.spinePublicAssets = publicAssets;
  await mkdir(destination, { recursive: true });
  const hashes = {};
  for (const name of sourceFiles.sort()) {
    const to = path.join(destination, name), bytes = blob(name);
    await mkdir(path.dirname(to), { recursive: true });
    await writeFile(to, bytes); hashes[name] = hash(bytes);
  }
  const packageJson = JSON.stringify(manifest, null, 2) + '\n';
  await writeFile(path.join(destination, 'package.json'), packageJson); hashes['package.json'] = hash(packageJson);
  const provenance = { schemaVersion: 1, sourceRepository, sourcePath, sourceCommit, publicAssets, hashes };
  await writeFile(path.join(destination, provenanceName), JSON.stringify(provenance, null, 2) + '\n');
  const verification = await verifyDistribution(destination);
  if (!verification.ok) throw new Error(verification.errors.join('; '));
  return { output: destination, files: Object.keys(hashes).length, sourceCommit };
}

/** Verifies bytes and declared exports. Hashes detect drift; they are not a publisher signature. */
export async function verifyDistribution(directory) {
  const errors = [];
  try {
    const provenance = JSON.parse(await readFile(path.join(directory, provenanceName), 'utf8'));
    if (provenance.schemaVersion !== 1 || !/^[a-f0-9]{40}$/i.test(provenance.sourceCommit) ||
      provenance.sourceRepository !== 'SpineInnovTech/spineworkspace-live' || provenance.sourcePath !== 'packages/design-system' ||
      !provenance.hashes || typeof provenance.hashes !== 'object' || Array.isArray(provenance.hashes)) throw new Error('Invalid provenance');
    const actual = await filesBelow(directory);
    const declared = Object.keys(provenance.hashes);
    if (JSON.stringify(actual.filter((f) => f !== provenanceName).sort()) !== JSON.stringify([...declared].sort())) errors.push('File inventory differs from provenance');
    for (const [name, expected] of Object.entries(provenance.hashes)) {
      if (!safeRelative(name) || !/^[a-f0-9]{64}$/.test(expected)) { errors.push(`Unsafe provenance entry: ${name}`); continue; }
      try { if (hash(await readFile(path.join(directory, name))) !== expected) errors.push(`Hash mismatch: ${name}`); }
      catch { errors.push(`Missing file: ${name}`); }
    }
    const manifest = JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8'));
    if (manifest.spineSource?.repository !== provenance.sourceRepository ||
      manifest.spineSource?.path !== provenance.sourcePath || manifest.spineSource?.commit !== provenance.sourceCommit) errors.push('Manifest identity differs from provenance');
    if (JSON.stringify(manifest.spinePublicAssets) !== JSON.stringify(publicAssets) ||
      JSON.stringify(provenance.publicAssets) !== JSON.stringify(publicAssets) ||
      Object.keys(publicAssets).some((name) => !declared.includes(name))) errors.push('Public asset mappings differ from provenance');
    const targets = [];
    function collect(value) { if (typeof value === 'string') targets.push(value); else if (value && typeof value === 'object') Object.values(value).forEach(collect); }
    collect(manifest.exports); collect(manifest.main); collect(manifest.types);
    for (const target of targets) {
      if (!target.startsWith('./') || !safeRelative(target.slice(2))) { errors.push(`Unsafe export: ${target}`); continue; }
      const relative = target.slice(2);
      if (relative.includes('*')) {
        const [before, after] = relative.split('*');
        if (!declared.some((file) => file.startsWith(before) && file.endsWith(after))) errors.push(`Empty export: ${target}`);
      } else if (!declared.includes(relative)) errors.push(`Missing export: ${target}`);
    }
  } catch (error) { errors.push(error.message); }
  return { ok: errors.length === 0, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [command, directory] = process.argv.slice(2);
  try {
    const result = command === 'verify' ? await verifyDistribution(directory) :
      command === 'export' ? await exportDesignSystem({ output: directory }) : (() => { throw new Error('Usage: export.mjs export|verify DIRECTORY'); })();
    console.log(JSON.stringify(result, null, 2));
    if (result.ok === false) process.exitCode = 1;
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
