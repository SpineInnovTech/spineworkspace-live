#!/usr/bin/env node
/**
 * KV-staged Cloudflare MCP deploy for spineworkspace-context-fetch.
 * Splits gzip+base64 bundle into MCP-sized chunks, uploads to CACHE KV,
 * then deploys by reassembling in a final MCP execute() call.
 *
 * Usage:
 *   node scripts/p0-6-mcp-kv-staged-deploy-context-fetch.mjs --print-meta
 *   node scripts/p0-6-mcp-kv-staged-deploy-context-fetch.mjs --print-upload 0
 *   node scripts/p0-6-mcp-kv-staged-deploy-context-fetch.mjs --print-deploy
 */
import { readFileSync } from "node:fs";

const CHUNK_SIZE = 15000;
const KV_NAMESPACE = "18aa20dfeb304f0ba592d9070964dd31";
const STAGING_PREFIX = "p06-context-fetch-v2";
const b64Path = process.env.B64_PATH ?? "/tmp/context-fetch-gzip.b64";

const b64 = readFileSync(b64Path, "utf8").trim();
const chunks = [];
for (let i = 0; i < b64.length; i += CHUNK_SIZE) {
  chunks.push(b64.slice(i, i + CHUNK_SIZE));
}
let bundleHash = 0;
for (let i = 0; i < b64.length; i++) {
  bundleHash = ((bundleHash * 31 + b64.charCodeAt(i)) >>> 0);
}
const manifest = {
  prefix: STAGING_PREFIX,
  chunk_count: chunks.length,
  total_len: b64.length,
  hash: bundleHash,
};

const printMeta = process.argv.includes("--print-meta");
const uploadIdx = process.argv.indexOf("--print-upload");
const printDeploy = process.argv.includes("--print-deploy");

if (printMeta) {
  console.log(JSON.stringify({ ...manifest, kv_namespace: KV_NAMESPACE }, null, 2));
  process.exit(0);
}

if (uploadIdx >= 0) {
  const idx = Number(process.argv[uploadIdx + 1]);
  if (!Number.isInteger(idx) || idx < 0 || idx >= chunks.length) {
    console.error(`Invalid chunk index ${process.argv[uploadIdx + 1]}`);
    process.exit(2);
  }
  const key = `${STAGING_PREFIX}/chunk/${idx}`;
  const chunk = chunks[idx];
  const code = `async () => {
  const ns = ${JSON.stringify(KV_NAMESPACE)};
  const key = ${JSON.stringify(key)};
  const value = ${JSON.stringify(chunk)};
  const put = await cloudflare.request({
    method: 'PUT',
    path: '/accounts/' + accountId + '/storage/kv/namespaces/' + ns + '/values/' + encodeURIComponent(key),
    body: value,
    contentType: 'text/plain',
    rawBody: true
  });
  return { key, chunk_index: ${idx}, put_success: put.success, put_status: put.status, value_len: value.length };
}`;
  process.stdout.write(code);
  process.exit(0);
}

if (printDeploy) {
  const manifestKey = `${STAGING_PREFIX}/manifest`;
  const code = `async () => {
  const workerName = 'spineworkspace-context-fetch';
  const ns = ${JSON.stringify(KV_NAMESPACE)};
  const manifestKey = ${JSON.stringify(manifestKey)};
  const expected = ${JSON.stringify(manifest)};

  const manifestPut = await cloudflare.request({
    method: 'PUT',
    path: '/accounts/' + accountId + '/storage/kv/namespaces/' + ns + '/values/' + encodeURIComponent(manifestKey),
    body: JSON.stringify(expected),
    contentType: 'application/json',
    rawBody: true
  });
  if (!manifestPut.success) return { step: 'manifest_put', manifestPut };

  const parts = [];
  for (let i = 0; i < expected.chunk_count; i++) {
    const key = expected.prefix + '/chunk/' + i;
    const got = await cloudflare.request({
      method: 'GET',
      path: '/accounts/' + accountId + '/storage/kv/namespaces/' + ns + '/values/' + encodeURIComponent(key)
    });
    if (!got.success || typeof got.result !== 'string') {
      return { step: 'chunk_get', chunk: i, got };
    }
    parts.push(got.result);
  }
  const gzB64 = parts.join('');
  if (gzB64.length !== expected.total_len) {
    return { step: 'len_check', expected: expected.total_len, actual: gzB64.length };
  }
  let hash = 0;
  for (let i = 0; i < gzB64.length; i++) hash = ((hash * 31 + gzB64.charCodeAt(i)) >>> 0);
  if (hash !== expected.hash) {
    return { step: 'hash_check', expected: expected.hash, actual: hash };
  }

  const gzBytes = Uint8Array.from(atob(gzB64), (c) => c.charCodeAt(0));
  const script = new TextDecoder().decode(
    await new Response(new Blob([gzBytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  );

  const metadata = {
    main_module: 'index.js',
    compatibility_date: '2024-12-01',
    compatibility_flags: ['nodejs_compat'],
    bindings: [
      { type: 'd1', name: 'DB', id: 'ed1f534a-df1e-4783-8a74-8d6d70d067ff' },
      { type: 'vectorize', name: 'VECTORIZE', index_name: 'integratewise-knowledge' },
      { type: 'durable_object_namespace', name: 'MEMORY', class_name: 'ContextMemoryDO' },
      { type: 'service', name: 'SPINE', service: 'spineworkspace-spine' }
    ],
    migrations: { migrated_classes: ['ContextMemoryDO'], tag: 'v1-context-memory-do' },
    observability: {
      enabled: true,
      logs: { enabled: true, invocation_logs: true, head_sampling_rate: 1 },
      traces: { enabled: true, head_sampling_rate: 1 }
    }
  };

  const boundary = '----cf' + Date.now();
  const body = [
    '--' + boundary,
    'Content-Disposition: form-data; name="metadata"',
    'Content-Type: application/json',
    '',
    JSON.stringify(metadata),
    '--' + boundary,
    'Content-Disposition: form-data; name="index.js"; filename="index.js"',
    'Content-Type: application/javascript+module',
    '',
    script,
    '--' + boundary + '--',
    ''
  ].join('\\r\\n');

  const put = await cloudflare.request({
    method: 'PUT',
    path: '/accounts/' + accountId + '/workers/scripts/' + workerName,
    body,
    contentType: 'multipart/form-data; boundary=' + boundary,
    rawBody: true
  });

  const versions = await cloudflare.request({
    method: 'GET',
    path: '/accounts/' + accountId + '/workers/scripts/' + workerName + '/versions?per_page=1'
  });
  const latest = versions.result?.items?.[0];

  const deleted = [];
  for (let i = 0; i < expected.chunk_count; i++) {
    const key = expected.prefix + '/chunk/' + i;
    const del = await cloudflare.request({
      method: 'DELETE',
      path: '/accounts/' + accountId + '/storage/kv/namespaces/' + ns + '/values/' + encodeURIComponent(key)
    });
    deleted.push({ key, success: del.success, status: del.status });
  }
  const manifestDel = await cloudflare.request({
    method: 'DELETE',
    path: '/accounts/' + accountId + '/storage/kv/namespaces/' + ns + '/values/' + encodeURIComponent(manifestKey)
  });

  return {
    put_success: put.success,
    put_status: put.status,
    put_errors: put.errors,
    script_bytes: script.length,
    version_id: latest?.id ?? null,
    version_number: latest?.number ?? null,
    integrity: { total_len: gzB64.length, hash },
    cleanup: { chunks: deleted, manifest: { success: manifestDel.success, status: manifestDel.status } }
  };
}`;
  process.stdout.write(code);
  process.exit(0);
}

console.error("Use --print-meta, --print-upload N, or --print-deploy");
process.exit(2);
