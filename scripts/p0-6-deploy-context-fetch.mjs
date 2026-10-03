#!/usr/bin/env node
/**
 * Deploy spineworkspace-context-fetch to prod via Cloudflare Workers API.
 *
 * Builds bundle with wrangler (no auth) then uploads with CLOUDFLARE_API_TOKEN.
 * Gateway CONTEXT_FETCH binding targets this worker name.
 *
 * Usage:
 *   CLOUDFLARE_API_TOKEN=... node scripts/p0-6-deploy-context-fetch.mjs
 *   CLOUDFLARE_API_TOKEN=... node scripts/p0-6-deploy-context-fetch.mjs --dry-run
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dryRun = process.argv.includes("--dry-run");
const accountId =
  process.env.CLOUDFLARE_ACCOUNT_ID ?? "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const token = process.env.CLOUDFLARE_API_TOKEN;
const workerName = "spineworkspace-context-fetch";
const serviceDir = join(root, "services/context-fetch");

if (!token && !dryRun) {
  console.error("CLOUDFLARE_API_TOKEN required (Workers Scripts Edit scope).");
  process.exit(2);
}

const outdir = mkdtempSync(join(tmpdir(), "context-fetch-bundle-"));
try {
  execFileSync(
    "pnpm",
    [
      "exec",
      "wrangler",
      "deploy",
      "--config",
      "wrangler.toml",
      "--env",
      "prod",
      "--outdir",
      outdir,
      "--dry-run",
    ],
    { cwd: serviceDir, stdio: "inherit", env: { ...process.env, CLOUDFLARE_API_TOKEN: "" } }
  );

  const script = readFileSync(join(outdir, "index.js"), "utf8");
  const metadata = {
    main_module: "index.js",
    compatibility_date: "2024-12-01",
    compatibility_flags: ["nodejs_compat"],
    bindings: [
      {
        type: "d1",
        name: "DB",
        id: "ed1f534a-df1e-4783-8a74-8d6d70d067ff",
      },
      {
        type: "kv_namespace",
        name: "VIEW_CACHE",
        namespace_id: "b9d11750d16a4029919377f87e268232",
      },
      {
        type: "kv_namespace",
        name: "CONTEXT_CACHE",
        namespace_id: "0310bf1de3bd476c9ddcfad6ac2b6902",
      },
      {
        type: "vectorize",
        name: "VECTORIZE",
        index_name: "integratewise-knowledge",
      },
      {
        type: "durable_object_namespace",
        name: "MEMORY",
        class_name: "ContextMemoryDO",
      },
    ],
    migrations: {
      new_classes: ["ContextMemoryDO"],
      tag: "v1-context-memory-do",
    },
    observability: {
      enabled: true,
      logs: { enabled: true, invocation_logs: true, head_sampling_rate: 1 },
      traces: { enabled: true, head_sampling_rate: 1 },
    },
  };

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          program: "P0.6-deploy-context-fetch",
          dry_run: true,
          worker: workerName,
          account_id: accountId,
          script_bytes: script.length,
          bindings: metadata.bindings.length,
          outdir,
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  const boundary = `----cf${Date.now()}`;
  const metaPart = JSON.stringify(metadata);
  const body = [
    `--${boundary}`,
    'Content-Disposition: form-data; name="metadata"',
    "Content-Type: application/json",
    "",
    metaPart,
    `--${boundary}`,
    'Content-Disposition: form-data; name="index.js"; filename="index.js"',
    "Content-Type: application/javascript+module",
    "",
    script,
    `--${boundary}--`,
    "",
  ].join("\r\n");

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${workerName}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
      },
      body,
    }
  );
  const json = await res.json();
  if (!json.success) {
    const msg = json.errors?.map((e) => e.message).join("; ") ?? res.statusText;
    console.error(`Deploy failed: ${msg}`);
    process.exit(1);
  }

  console.log(`Deployed ${workerName} (${script.length} bytes)`);
  console.log("Next: node scripts/p0-6-capture-revisions.mjs --apply");
} finally {
  rmSync(outdir, { recursive: true, force: true });
}
