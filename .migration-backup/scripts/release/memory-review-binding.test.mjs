import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { memorySchema } from "./production-memory-schema.mjs";

// Use the actual pinned release bundler (including Node compatibility shims)
// and workerd/Miniflare. Dry-run has no publication or resource mutation.
const wranglerRequire = createRequire(import.meta.resolve("wrangler/package.json"));
const { Miniflare } = wranglerRequire("miniflare");
const wrangler = join(dirname(wranglerRequire.resolve("wrangler/package.json")), "bin/wrangler.js");

test("real private binding reads durable tenant memory; default HTTP and unrelated operations stay denied", { timeout: 60000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), "spine-memory-binding-"));
  let runtime;
  try {
    const bundle = join(directory, "worker.js");
    await promisify(execFile)(process.execPath, [wrangler, "deploy", "--dry-run", "--config",
      resolve("services/pipeline/wrangler.toml"), "--env", "prod", "--outdir", directory], {
      timeout: 45000, maxBuffer: 2 * 1024 * 1024,
      env: { ...process.env, CLOUDFLARE_API_TOKEN: "", CLOUDFLARE_API_KEY: "", WRANGLER_SEND_METRICS: "false" },
    });
    runtime = new Miniflare({ workers: [
      {
        name: "web", modules: true, compatibilityDate: "2024-12-01",
        script: `export default { fetch(request, env) {
          const url = new URL(request.url);
          const headers = new Headers({"content-type":"application/json"});
          const tenant = request.headers.get("x-fixture-tenant");
          if (tenant) headers.set("x-tenant-id", tenant);
          return env.PIPELINE.fetch(new Request("https://pipeline.internal" + url.pathname + url.search, {
            method: request.method, headers,
            ...(request.method === "POST" ? {body: request.body} : {})
          }));
        }};`,
        serviceBindings: { PIPELINE: { name: "pipeline", entrypoint: "MemoryReviewService" } },
      },
      {
        name: "pipeline", modules: true, modulesRoot: directory, scriptPath: bundle,
        compatibilityDate: "2024-12-01", compatibilityFlags: ["nodejs_compat_v2"],
        d1Databases: { CACHE_DB: "memory-review-fixture" },
      },
    ] });
    await runtime.ready;
    const db = await runtime.getD1Database("CACHE_DB", "pipeline");
    const statements = memorySchema().sql.replace(/--[^\n]*/g, "").split(";").map(sql => sql.trim()).filter(Boolean);
    await db.batch(statements.map(sql => db.prepare(sql)));
    for (const [id, tenant] of [["record-a", "tenant-a"], ["record-b", "tenant-b"]]) {
      await db.prepare("INSERT INTO org_memory(id,tenant_id,topic,content,requested_by,created_at,updated_at) VALUES(?,?,?,?,?,?,?)")
        .bind(id, tenant, id, "received source content", "requester-a", "now", "now").run();
    }
    const request = (path, tenant = "tenant-a", init = {}) => runtime.dispatchFetch(`https://web.fixture${path}`, {
      ...init, headers: { ...(tenant ? { "x-fixture-tenant": tenant } : {}), ...init.headers },
    });
    for (let reload = 0; reload < 2; reload++) {
      const response = await request("/v1/memory/promotion/pending");
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.deepEqual(body.data.map(row => row.id), ["record-a"]);
      assert.match(body.data[0].content_hash, /^[a-f0-9]{64}$/);
    }
    assert.equal((await request("/v1/memory/promotion/pending", "")).status, 401);
    for (const [path, method] of [
      ["/v1/memory/write", "POST"], ["/v1/spine/kpi", "POST"], ["/health", "GET"],
      ["/v1/memory/promotion/pending", "POST"], ["/v1/memory/promotion/decision", "GET"],
    ]) assert.equal((await request(path, "tenant-a", { method })).status, 404);
    const decide = (memory_id, reviewer_id) => request("/v1/memory/promotion/decision", "tenant-a", {
      method: "POST", body: JSON.stringify({ memory_id, reviewer_id, decision: "approve" }),
    });
    assert.equal((await decide("record-b", "reviewer-b")).status, 404);
    assert.equal((await decide("record-a", "requester-a")).status, 403);
    assert.equal((await decide("record-a", "reviewer-b")).status, 200);
    const approved = await request("/v1/memory/promotion/approved");
    assert.equal(approved.status, 200);
    assert.deepEqual((await approved.json()).data.map(row => row.id), ["record-a"]);

    const publicPipeline = await runtime.getWorker("pipeline");
    const unauthenticated = await publicPipeline.fetch("https://pipeline.fixture/v1/memory/promotion/pending", {
      headers: { "x-tenant-id": "tenant-a" },
    });
    assert.equal(unauthenticated.status, 401);
  } finally {
    if (runtime) await runtime.dispose();
    await rm(directory, { recursive: true, force: true });
  }
});
