#!/usr/bin/env node
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "p0-6-promote-"));
const tplPath = join(dir, "template.json");

writeFileSync(
  tplPath,
  JSON.stringify(
    {
      confirmed_by_one_access: false,
      fields: {
        "host.type": { value: null, proposed_value: "devin", proposal_reason: "host_estate" },
        "host.installation_id": {
          value: null,
          proposed_value: "hr_devin_test",
          proposal_reason: "host_estate",
        },
        "support.provider": {
          value: null,
          proposed_value: "linear",
          proposal_reason: "managed_composio_active",
        },
        "support.connection_id": {
          value: null,
          proposed_value: "linear_y",
          proposal_reason: "managed_composio_active",
        },
        "communication.provider": {
          value: null,
          proposed_value: "customer-io",
          proposal_reason: "host_estate_authenticated",
        },
        "communication.artifact_id": {
          value: null,
          proposed_value: "host:devin:customer-io",
          proposal_reason: "host_estate_authenticated",
        },
        "crm.provider": {
          value: null,
          proposed_value: "hubspot",
          proposal_reason: "managed_composio_active",
        },
        "crm.connection_id": {
          value: null,
          proposed_value: "hubspot_cz",
          proposal_reason: "managed_composio_active",
        },
        workspace: { value: null },
        user: { value: null },
      },
    },
    null,
    2
  )
);

execFileSync(
  "node",
  ["scripts/p0-6-promote-proposed-freeze.mjs", "--from", tplPath, "--write", "--json"],
  { cwd: root, encoding: "utf8" }
);

const out = JSON.parse(readFileSync(tplPath, "utf8"));
assert.equal(out.confirmed_by_one_access, false);
assert.equal(out.fields["crm.provider"].value, "hubspot");
assert.equal(out.fields["crm.connection_id"].value, "hubspot_cz");
assert.equal(out.fields["support.provider"].value, "linear");
assert.equal(out.fields["communication.provider"].value, "customer-io");
assert.equal(out.fields["host.type"].value, "devin");
assert.ok(out.promoted_fields.includes("crm.provider"));

rmSync(dir, { recursive: true, force: true });
console.log("p0-6-promote-proposed-freeze.test.mjs — pass");
