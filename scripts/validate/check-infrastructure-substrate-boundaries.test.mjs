import { spawnSync } from "node:child_process";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

test("Rule R23 — spine domain layers free of direct Cloudflare substrate imports", () => {
  const result = spawnSync("node", ["scripts/validate/check-architecture-boundaries.mjs", "--strict"], {
    cwd: ROOT,
    encoding: "utf-8",
  });
  const out = `${result.stdout}\n${result.stderr}`;
  assert.match(out, /✅ Rule R23:/);
  assert.doesNotMatch(out, /❌ Rule R23:/);
});
