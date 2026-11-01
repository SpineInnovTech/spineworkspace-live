import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { memorySchema } from "./production-memory-schema.mjs";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";

const wranglerRequire = createRequire(import.meta.resolve("wrangler/package.json"));
const { Miniflare } = wranglerRequire("miniflare");
const wrangler = join(dirname(wranglerRequire.resolve("wrangler/package.json")), "bin/wrangler.js");

test(
  "real Continuity named binding isolates organization/personal memory and exposes no writes",
  { timeout: 60000 },
  async () => {
    const config = readReleaseTargetConfigs(["mcp-connector"])["mcp-connector"].env.prod;
    assert.ok(
      config.services.some(
        (binding) =>
          binding.binding === "CONTINUITY_MEMORY" &&
          binding.service === "spineworkspace-continuity" &&
          binding.entrypoint === "MemoryReadService"
      )
    );
    const directory = await mkdtemp(join(tmpdir(), "spine-continuity-memory-"));
    let runtime;
    try {
      await promisify(execFile)(
        process.execPath,
        [
          wrangler,
          "deploy",
          "--dry-run",
          "--config",
          resolve("services/continuity/wrangler.toml"),
          "--env",
          "prod",
          "--outdir",
          directory,
        ],
        {
          timeout: 45000,
          maxBuffer: 2 * 1024 * 1024,
          env: {
            ...process.env,
            CLOUDFLARE_API_TOKEN: "",
            CLOUDFLARE_API_KEY: "",
            WRANGLER_SEND_METRICS: "false",
          },
        }
      );
      runtime = new Miniflare({
        workers: [
          {
            name: "mcp-caller",
            modules: true,
            compatibilityDate: "2024-12-30",
            script: `export default {
        fetch(request, env) { return env.MEMORY.fetch(request); }
      };`,
            serviceBindings: { MEMORY: { name: "continuity", entrypoint: "MemoryReadService" } },
          },
          {
            name: "continuity",
            modules: true,
            modulesRoot: directory,
            scriptPath: join(directory, "worker.js"),
            compatibilityDate: "2024-12-30",
            compatibilityFlags: ["nodejs_compat_v2"],
            d1Databases: { DB: "continuity-memory-fixture" },
          },
        ],
      });
      await runtime.ready;
      const db = await runtime.getD1Database("DB", "continuity");
      const statements = memorySchema()
        .sql.replace(/--[^\n]*/g, "")
        .split(";")
        .map((sql) => sql.trim())
        .filter(Boolean);
      await db.batch(statements.map((sql) => db.prepare(sql)));
      for (const [id, tenant, state] of [
        ["approved-a", "tenant-a", "approved"],
        ["pending-a", "tenant-a", "staging"],
        ["approved-b", "tenant-b", "approved"],
      ])
        await db
          .prepare(
            "INSERT INTO org_memory(id,tenant_id,topic,content,governance_state,created_at,updated_at) VALUES(?,?,?,?,?,?,?)"
          )
          .bind(id, tenant, id, "source context", state, "now", "now")
          .run();
      for (const [id, tenant, user] of [
        ["personal-a", "tenant-a", "human-a"],
        ["personal-b", "tenant-a", "human-b"],
        ["agent-a", "tenant-a", "twin:human-a"],
        ["foreign-a", "tenant-b", "human-a"],
      ])
        await db
          .prepare(
            "INSERT INTO personal_memory(id,tenant_id,user_id,topic,category,content,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)"
          )
          .bind(
            id,
            tenant,
            user,
            id,
            "favorite",
            '{"name":"Saved item","type":"account"}',
            "now",
            "now"
          )
          .run();
      const request = (
        path,
        headers = { "x-tenant-id": "tenant-a", "x-user-id": "human-a" },
        method = "GET"
      ) => runtime.dispatchFetch(`https://caller.fixture${path}`, { headers, method });
      for (let repeat = 0; repeat < 2; repeat++) {
        const response = await request("/v1/continuity/assemble?scopes=org,personal");
        assert.equal(response.status, 200);
        const result = await response.json();
        assert.deepEqual(
          result.scopes.org.map((row) => row.id),
          ["approved-a"]
        );
        assert.deepEqual(
          result.scopes.personal.map((row) => row.id),
          ["personal-a"]
        );
        assert.equal(result.scopes.personal[0].topic, "personal-a"); // topic-only writer compatibility
      }
      assert.equal((await request("/v1/continuity/assemble", {})).status, 401);
      for (const query of ["scopes=team", "scopes=role", "role=owner", "user_id=human-b"])
        assert.equal((await request(`/v1/continuity/assemble?${query}`)).status, 403);
      for (const [path, method] of [
        ["/v1/continuity/events", "POST"],
        ["/v1/continuity/assemble", "POST"],
        ["/v1/memory/write", "POST"],
      ])
        assert.equal((await request(path, undefined, method)).status, 404);
      const publicWorker = await runtime.getWorker("continuity");
      assert.equal(
        (
          await publicWorker.fetch("https://continuity.fixture/v1/continuity/assemble", {
            headers: { "x-tenant-id": "tenant-a", "x-user-id": "human-a", "cf-worker": "forged" },
          })
        ).status,
        401
      );
    } finally {
      if (runtime) await runtime.dispose();
      await rm(directory, { recursive: true, force: true });
    }
  }
);
