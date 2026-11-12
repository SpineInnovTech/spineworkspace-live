#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const snapshotFile = join(root, "docs/evidence/2026-10-03/mcp-d1-connections-snapshot.json");
const snapshotBackup = readFileSync(snapshotFile, "utf8");
// The refresh chain writes tracked evidence. Restore every file it can touch,
// byte for byte, whatever the outcome, so running the test leaves no changes.
const touchedEvidence = [
  "mcp-d1-connections-snapshot.json",
  "p0-6-authorized-source-plane.json",
  "p0-6-d1-freeze-candidates.json",
  "p0-6-preflight-blockers.json",
].map((name) => join(root, "docs/evidence/2026-10-03", name));
const evidenceBackups = new Map(touchedEvidence.map((file) => [file, existsSync(file) ? readFileSync(file) : null]));
function restoreEvidence() {
  for (const [file, content] of evidenceBackups) {
    if (content === null) rmSync(file, { force: true });
    else writeFileSync(file, content);
  }
}
try {

const mcpFixture = {
  success: true,
  count: 2,
  results: [
    {
      id: "crm-1",
      tenant_id: "iw-customer-zero",
      workspace_id: "iw-customer-zero",
      provider: "pipedrive",
      status: "healthy",
      owner_actor_id: "U3JTnantN8p3F9RWrVP55mp53Alh",
    },
    {
      id: "comm-1",
      tenant_id: "iw-customer-zero",
      workspace_id: "iw-customer-zero",
      provider: "google-mail",
      status: "healthy",
      owner_actor_id: "U3JTnantN8p3F9RWrVP55mp53Alh",
    },
  ],
};

let stdout = "";
try {
  stdout = execFileSync(
    "node",
    ["scripts/p0-6-refresh-d1-evidence.mjs", "--stdin-json", "--json"],
    { cwd: root, encoding: "utf8", input: JSON.stringify(mcpFixture) }
  );
} catch (e) {
  assert.equal(e.status, 2, "support still blocks live harness until One Access + freeze");
  stdout = e.stdout?.toString() ?? "";
}

const report = JSON.parse(stdout);
assert.equal(report.program, "P0.6-refresh-d1-evidence");
assert.equal(report.connection_count, 2);
assert.equal(report.crm_ready, true);
assert.equal(report.communication_ready, true);
assert.equal(report.support_ready, false);
assert.equal(report.ready_for_live_harness, false);

const snapshot = JSON.parse(
  readFileSync(join(root, "docs/evidence/2026-10-03/mcp-d1-connections-snapshot.json"), "utf8")
);
assert.equal(snapshot.count, 2);
assert.ok(snapshot.queried_at);

const freeze = JSON.parse(
  readFileSync(join(root, "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json"), "utf8")
);
assert.equal(freeze.d1_connections.length, 2);
assert.ok(freeze.candidates.crm.present_in_d1.includes("pipedrive-openapi"));

writeFileSync(snapshotFile, snapshotBackup);
try {
  execFileSync(
    "node",
    ["scripts/p0-6-refresh-d1-evidence.mjs", "--from-json", snapshotFile, "--json"],
    { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
  );
} catch (e) {
  assert.equal(e.status, 2, "canonical snapshot still has D1 certification blockers");
}

console.log("p0-6-refresh-d1-evidence.test.mjs — pass");
} finally {
  restoreEvidence();
}
