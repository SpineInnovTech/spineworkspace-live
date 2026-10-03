#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function runFromJson(path) {
  try {
    return execFileSync(
      "node",
      ["scripts/p0-6-d1-freeze-candidates.mjs", "--from-json", path, "--json"],
      { cwd: root, encoding: "utf8" }
    );
  } catch (e) {
    assert.equal(e.status, 1, "expected exit 1 when certification blockers present");
    return e.stdout?.toString() ?? "";
  }
}

const out = runFromJson("docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json");
const report = JSON.parse(out);
assert.equal(report.tenant, "iw-customer-zero");
assert.equal(report.d1_connections.length, 5);
assert.equal(report.candidates.workspace.values[0], "iw-customer-zero");
assert.equal(report.candidates.crm.certification_blocker, true);
assert.equal(report.candidates.communication.certification_blocker, true);
assert.ok(report.certification_blockers.length >= 3);
assert.ok(report.provider_alias_map["google-mail"] === "gmail");

let aliasedOut = "";
try {
  aliasedOut = execFileSync(
    "node",
    ["scripts/p0-6-d1-freeze-candidates.mjs", "--stdin-json", "--json"],
    {
      cwd: root,
      encoding: "utf8",
      input: JSON.stringify([
        {
          id: "crm-1",
          provider: "pipedrive",
          status: "healthy",
          workspace_id: "iw-customer-zero",
          owner_actor_id: "U3JTnantN8p3F9RWrVP55mp53Alh",
        },
        {
          id: "comm-1",
          provider: "google-mail",
          status: "healthy",
          workspace_id: "iw-customer-zero",
          owner_actor_id: "U3JTnantN8p3F9RWrVP55mp53Alh",
        },
      ]),
    }
  );
} catch (e) {
  assert.equal(e.status, 1, "support blocker still yields exit 1");
  aliasedOut = e.stdout?.toString() ?? "";
}

const aliased = JSON.parse(aliasedOut);
assert.equal(aliased.candidates.crm.certification_blocker, false);
assert.equal(aliased.candidates.communication.certification_blocker, false);
assert.deepEqual(aliased.candidates.crm.present_in_d1, ["pipedrive-openapi"]);
assert.deepEqual(aliased.candidates.communication.present_in_d1, ["gmail"]);
assert.equal(aliased.d1_connections[0].audit_provider, "pipedrive-openapi");
assert.equal(aliased.d1_connections[1].audit_provider, "gmail");

let mcpOut = "";
try {
  mcpOut = execFileSync(
    "node",
    ["scripts/p0-6-d1-freeze-candidates.mjs", "--stdin-json", "--json"],
    {
      cwd: root,
      encoding: "utf8",
      input: JSON.stringify({
        success: true,
        count: 1,
        results: [
          {
            id: "crm-mcp",
            provider: "pipedrive",
            status: "healthy",
            workspace_id: "iw-customer-zero",
            owner_actor_id: "U3JTnantN8p3F9RWrVP55mp53Alh",
          },
        ],
      }),
    }
  );
} catch (e) {
  assert.equal(e.status, 1);
  mcpOut = e.stdout?.toString() ?? "";
}
const mcpReport = JSON.parse(mcpOut);
assert.equal(mcpReport.d1_connections.length, 1);
assert.equal(mcpReport.d1_connections[0].audit_provider, "pipedrive-openapi");

console.log("p0-6-d1-freeze-candidates.test.mjs — 13/13 pass");
