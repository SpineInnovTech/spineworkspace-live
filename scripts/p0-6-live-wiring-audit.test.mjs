#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const artifact = JSON.parse(
  readFileSync(join(root, "docs/evidence/2026-10-03/p0-6-live-wiring-audit.json"), "utf8")
);

assert.equal(artifact.wiring_ok, true);
assert.equal(artifact.gateway.context_fetch.service, "spineworkspace-context-fetch");
assert.equal(artifact.context_fetch.version, 2);
assert.equal(artifact.customer_zero_d1.tenant.tenant_id, "iw-customer-zero");
assert.ok(artifact.customer_zero_d1.views.length >= 2);

const out = execFileSync("node", ["scripts/p0-6-live-wiring-audit.mjs", "--from-evidence"], {
  cwd: root,
  encoding: "utf8",
});
assert.match(out, /wiring_ok: true/);

console.log("p0-6-live-wiring-audit.test.mjs — 2/2 pass");
