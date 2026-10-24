import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../../", import.meta.url));

function runLegacy(script, args, overrides = {}) {
  const temporary = mkdtempSync(path.join(tmpdir(), "legacy-frontend-publisher-"));
  const log = path.join(temporary, "calls.jsonl");
  for (const executable of ["pnpm", "wrangler", "doppler", "curl"]) {
    writeFileSync(path.join(temporary, executable), `#!${process.execPath}\n` + `
import fs from "node:fs";
fs.appendFileSync(process.env.PUBLISH_TEST_LOG, JSON.stringify({ executable: ${JSON.stringify(executable)}, args: process.argv.slice(2) }) + "\\n");
`, { mode: 0o755 });
  }
  try {
    const result = spawnSync("bash", [script, ...args], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${temporary}${path.delimiter}${process.env.PATH}`,
        PUBLISH_TEST_LOG: log,
        CI: "true",
        ...overrides,
      },
    });
    assert.ifError(result.error);
    let calls = [];
    try { calls = readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map(JSON.parse); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    return { ...result, calls };
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

for (const target of ["frontend", "web", "app", "marketing", "all"]) {
  for (const script of ["scripts/deploy-production.sh", "scripts/cloudflare-deploy.sh"]) {
    test(`${script} rejects ${target} before credential access or publication`, () => {
      const args = script.endsWith("deploy-production.sh")
        ? [`--target=${target}`, "--env=production", "--force"]
        : [target, "production"];
      const result = runLegacy(script, args);
      assert.equal(result.status, 2, result.stdout + result.stderr);
      assert.match(result.stderr, /Legacy frontend\/all publication is retired/);
      assert.match(result.stderr, /COMPONENT=pages PAGES_TARGET=web ENVIRONMENT=prod DRY_RUN=true bash scripts\/circleci\/publish-surface\.sh/);
      assert.match(result.stderr, /PAGES_TARGET=marketing/);
      assert.deepEqual(result.calls, []);
    });
  }
}

test("the historical Cloudflare command preserves its separate Gateway branch", () => {
  const result = runLegacy("scripts/cloudflare-deploy.sh", ["gateway", "production"]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.deepEqual(result.calls, [
    { executable: "doppler", args: ["whoami"] },
    { executable: "wrangler", args: ["whoami"] },
    { executable: "wrangler", args: ["deploy", "-c", "services/gateway/wrangler.toml", "--env", "prod", "--keep-vars"] },
  ]);
});

test("the retired frontend paths no longer contain Pages publishing commands", () => {
  for (const script of ["scripts/deploy-production.sh", "scripts/cloudflare-deploy.sh"]) {
    const source = readFileSync(path.join(root, script), "utf8");
    assert.doesNotMatch(source, /wrangler\s+pages\s+deploy/);
    assert.doesNotMatch(source, /spineworkspace\.pages\.dev/);
  }
});
