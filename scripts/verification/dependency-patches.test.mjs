import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const root = fileURLToPath(new URL('../../', import.meta.url));

// Follow actual consumer links; do not accidentally test a stale package left
// in pnpm's store after an update. Binary-only parents need no code execution.
function dependency(importer, names) {
  let directory = resolve(root, importer);
  let require;
  for (const name of names) {
    require = createRequire(join(directory, 'package.json'));
    const search = require.resolve.paths(name).find(path => existsSync(join(path, name, 'package.json')));
    assert.ok(search, `Missing ${name} under ${importer}`);
    directory = realpathSync(join(search, name));
  }
  const name = names.at(-1);
  return { load: () => require(name), entry: () => require.resolve(name), package: JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) };
}

async function listen(server) {
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  return `http://127.0.0.1:${server.address().port}`;
}
async function close(server) { await new Promise(resolve => server.close(resolve)); }

test('Axios transport removes a cross-realm custom credential on a loopback cross-origin redirect', async () => {
  const { http } = dependency('packages/connectors', ['axios', 'follow-redirects']).load();
  const target = createServer((request, response) => response.end(JSON.stringify({ probe: request.headers['x-fixture-credential'], harmless: request.headers['x-harmless'] })));
  const targetUrl = await listen(target);
  const source = createServer((_request, response) => { response.writeHead(302, { location: targetUrl }); response.end(); });
  const sourceUrl = await listen(source);
  try {
    const body = await new Promise((resolve, reject) => {
      const request = http.get(sourceUrl, { headers: { 'X-Fixture-Credential': 'local-fixture-only', 'X-Harmless': 'kept' }, sensitiveHeaders: runInNewContext('["X-Fixture-Credential"]') }, response => {
        let data = ''; response.on('data', chunk => data += chunk); response.on('end', () => resolve(JSON.parse(data))); response.on('error', reject);
      });
      request.on('error', reject); request.setTimeout(2000, () => request.destroy(new Error('fixture timeout')));
    });
    assert.equal(body.probe, undefined); assert.equal(body.harmless, 'kept');
  } finally { await close(source); await close(target); }
});

for (const [label, importer, chain, major] of [
  ['Express4', 'packages/descope-mcp', ['express', 'body-parser'], '1'],
  ['Express5', 'apps/marketing', ['shadcn', '@modelcontextprotocol/sdk', 'express', 'body-parser'], '2'],
]) test(`${label} keeps its body-parser major and parses valid gzip while rejecting malformed bytes`, async () => {
  const item = dependency(importer, chain); assert.equal(item.package.version.split('.')[0], major);
  const parser = item.load().json({ limit: '16kb' });
  const server = createServer((request, response) => parser(request, response, error => {
    response.writeHead(error ? 400 : 200, { 'content-type': 'application/json' }); response.end(JSON.stringify(error ? { invalid: true } : request.body));
  }));
  const url = await listen(server);
  try {
    const headers = { 'content-type': 'application/json', 'content-encoding': 'gzip' };
    const valid = await fetch(url, { method: 'POST', headers, body: gzipSync('{"fixture":true}') });
    assert.equal(valid.status, 200); assert.deepEqual(await valid.json(), { fixture: true });
    const invalid = await fetch(url, { method: 'POST', headers, body: Buffer.from('invalid gzip') });
    assert.equal(invalid.status, 400); await invalid.arrayBuffer();
  } finally { await close(server); }
});

for (const [label, importer, chain, major] of [
  ['legacy config', 'apps/mobile', ['react-native', '@react-native/community-cli-plugin', 'metro-config', 'cosmiconfig', 'js-yaml'], '3'],
  ['ESLint config', '.', ['eslint', '@eslint/eslintrc', 'js-yaml'], '4'],
]) test(`${label} retains its YAML major and rejects excessive empty merges`, () => {
  const item = dependency(importer, chain); assert.equal(item.package.version.split('.')[0], major);
  const yaml = item.load(); assert.deepEqual(yaml.load('enabled: true\nports: [80, 443]'), { enabled: true, ports: [80, 443] });
  assert.throws(() => yaml.load('a: &a {}\nb:\n  <<: [*a, *a, *a]', { maxTotalMergeKeys: 1 }));
});

for (const [importer, chain, major] of [
  ['apps/mobile', ['expo', '@expo/cli', 'form-data'], '3'],
  ['packages/connectors', ['axios', 'form-data'], '4'],
]) test(`form-data${major} retains its consumer API and prevents multipart header injection`, () => {
  const item = dependency(importer, chain); assert.equal(item.package.version.split('.')[0], major);
  const FormData = item.load(); const form = new FormData();
  form.append('field"\r\nX-Probe: injected', Buffer.from('fixture'), { filename: 'file"\r\nX-File: injected.txt' });
  const body = form.getBuffer().toString('utf8');
  assert.ok(body.includes('fixture')); assert.ok(form.getHeaders()['content-type'].startsWith('multipart/form-data; boundary='));
  assert.equal(body.includes('\r\nX-Probe:'), false); assert.equal(body.includes('\r\nX-File:'), false);
});

test('Agent TOML parser rejects the formerly nonterminating comment fixture in a bounded process', () => {
  const item = dependency('services/iw-agent-runtime', ['agents', 'just-bash', 'smol-toml']);
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', `import {createRequire} from 'node:module'; const {parse}=createRequire(import.meta.url)(${JSON.stringify(item.entry())}); if(parse('ok=true').ok!==true) process.exit(2); try { parse('a=[1 #'); process.exit(3); } catch {}`], { timeout: 3000, encoding: 'utf8', env: { PATH: process.env.PATH } });
  assert.equal(child.error, undefined); assert.equal(child.status, 0, child.stderr);
});

test('MCP rate-limit address parser preserves ordinary IP behavior without decimal leading-zero ambiguity', () => {
  const { Address4 } = dependency('apps/marketing', ['shadcn', '@modelcontextprotocol/sdk', 'express-rate-limit', 'ip-address']).load();
  assert.equal(new Address4('192.0.2.1').correctForm(), '192.0.2.1');
  let ambiguous;
  try { ambiguous = new Address4('010.0.0.1').correctForm(); } catch { ambiguous = null; }
  assert.notEqual(ambiguous, '10.0.0.1');
});

test('Frontend build tools preserve browserslist queries and source-map roundtrips', () => {
  const browserslist = dependency('apps/marketing', ['shadcn', 'browserslist']).load();
  assert.ok(browserslist('last 1 chrome version').every(entry => entry.startsWith('chrome ')));
  const { SourceMapGenerator, SourceMapConsumer } = dependency('apps/web', ['postcss', 'source-map-js']).load();
  const generator = new SourceMapGenerator({ file: 'bundle.js' }); generator.addMapping({ generated: { line: 1, column: 0 }, original: { line: 3, column: 2 }, source: 'fixture.js' });
  const consumer = new SourceMapConsumer(generator.toJSON()); assert.deepEqual(consumer.originalPositionFor({ line: 1, column: 0 }), { source: 'fixture.js', line: 3, column: 2, name: null });
});

test('Certificate, diagnostic, compression and temporary-file importers retain their APIs', async () => {
  const expo = ['expo', '@expo/cli'];
  const forge = dependency('apps/mobile', [...expo, 'node-forge']).load(); const digest = forge.md.sha256.create(); digest.update('fixture'); assert.equal(digest.digest().toHex().length, 64);
  const info = dependency('apps/marketing', ['shadcn', '@dotenvx/dotenvx', 'systeminformation']).load(); assert.equal(typeof info.services, 'function');
  const compression = dependency('apps/mobile', [...expo, 'compression']).load(); assert.equal(typeof compression(), 'function');
  const tmp = dependency('apps/desktop', ['electron-builder', 'app-builder-lib', '@malept/flatpak-bundler', 'tmp-promise']).load();
  const file = await tmp.file({ prefix: 'spine-patch-fixture-' }); try { assert.ok(existsSync(file.path)); } finally { await file.cleanup(); }
  assert.equal(existsSync(file.path), false);
});

test('Vite6 preserves allowed local modules and denies sensitive fixture files with import queries', async () => {
  const item = dependency('services/tenants', ['vitest', 'vite']);
  assert.equal(item.package.version, '6.4.5');
  const directory = await mkdtemp(join(tmpdir(), 'spine-vite-deny-'));
  await writeFile(join(directory, '.fixture-private'), 'local-fixture-only');
  await writeFile(join(directory, 'allowed.js'), 'export const fixture = true;');
  const server = await item.load().createServer({ root: directory, configFile: false, envFile: false,
    logLevel: 'silent', cacheDir: join(directory, '.cache'), optimizeDeps: { noDiscovery: true },
    server: { host: '127.0.0.1', port: 0, fs: { strict: true, allow: [directory], deny: ['**/.fixture-private'] } } });
  try {
    await server.listen();
    const base = `http://127.0.0.1:${server.httpServer.address().port}`;
    assert.equal((await fetch(`${base}/allowed.js`)).status, 200);
    for (const query of ['', '?raw', '?import&raw', '?import&url&inline']) {
      const response = await fetch(`${base}/.fixture-private${query}`);
      assert.equal(response.status, 403, query);
      assert.ok(!(await response.text()).includes('local-fixture-only'));
    }
  } finally { await server.close(); await rm(directory, { recursive: true, force: true }); }
});
