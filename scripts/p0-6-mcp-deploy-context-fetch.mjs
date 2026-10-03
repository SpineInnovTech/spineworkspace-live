#!/usr/bin/env node
/**
 * Emit Cloudflare MCP execute() payload for spineworkspace-context-fetch deploy.
 * Reads gzip+base64 bundle from /tmp/context-fetch-gzip.b64 (generate via dry-run first).
 *
 * Usage:
 *   node scripts/p0-6-deploy-context-fetch.mjs --dry-run  # build bundle
 *   gzip -c /tmp/context-fetch-deploy/index.js > /tmp/context-fetch-deploy/index.js.gz
 *   base64 -w0 /tmp/context-fetch-deploy/index.js.gz > /tmp/context-fetch-gzip.b64
 *   node scripts/p0-6-mcp-deploy-context-fetch.mjs --print-code
 *   node scripts/p0-6-mcp-deploy-context-fetch.mjs --fetch-url <raw-github-b64-url> --print-code
 */
import { readFileSync } from "node:fs";

const printCode = process.argv.includes("--print-code");
const fetchUrlIdx = process.argv.indexOf("--fetch-url");
const fetchUrl = fetchUrlIdx >= 0 ? process.argv[fetchUrlIdx + 1] : null;
const b64Path = process.env.B64_PATH ?? "/tmp/context-fetch-gzip.b64";

const loadScriptExpr = fetchUrl
  ? `const gzB64 = await fetch(${JSON.stringify(fetchUrl)}).then((r) => {
    if (!r.ok) throw new Error('bundle fetch failed: ' + r.status);
    return r.text();
  });
  const gzBytes = Uint8Array.from(atob(gzB64.trim()), (c) => c.charCodeAt(0));
  const script = new TextDecoder().decode(
    await new Response(new Blob([gzBytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  );`
  : (() => {
      const b64 = readFileSync(b64Path, "utf8").trim();
      return `const gzB64 = ${JSON.stringify(b64)};
  const gzBytes = Uint8Array.from(atob(gzB64), (c) => c.charCodeAt(0));
  const script = new TextDecoder().decode(
    await new Response(new Blob([gzBytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  );`;
    })();

const code = `async () => {
  const workerName = 'spineworkspace-context-fetch';
  ${loadScriptExpr}
  const metadata = {
    main_module: 'index.js',
    compatibility_date: '2024-12-01',
    compatibility_flags: ['nodejs_compat'],
    bindings: [
      { type: 'd1', name: 'DB', id: 'ed1f534a-df1e-4783-8a74-8d6d70d067ff' },
      { type: 'kv_namespace', name: 'VIEW_CACHE', namespace_id: 'b9d11750d16a4029919377f87e268232' },
      { type: 'kv_namespace', name: 'CONTEXT_CACHE', namespace_id: '0310bf1de3bd476c9ddcfad6ac2b6902' },
      { type: 'vectorize', name: 'VECTORIZE', index_name: 'integratewise-knowledge' },
      { type: 'durable_object_namespace', name: 'MEMORY', class_name: 'ContextMemoryDO' }
    ],
    migrations: { new_classes: ['ContextMemoryDO'], tag: 'v1-context-memory-do' },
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
  return {
    put_success: put.success,
    put_status: put.status,
    script_bytes: script.length,
    version_id: latest?.id ?? null,
    version_number: latest?.number ?? null
  };
}`;

if (printCode) {
  process.stdout.write(code);
} else {
  const meta = { code_length: code.length, fetch_url: fetchUrl ?? null };
  if (!fetchUrl) {
    meta.b64_length = readFileSync(b64Path, "utf8").trim().length;
  }
  console.log(JSON.stringify(meta, null, 2));
}
