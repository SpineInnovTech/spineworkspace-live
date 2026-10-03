#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const out = execFileSync("node", ["scripts/p0-6-nango-connect-guide.mjs", "--json"], {
  cwd: root,
  encoding: "utf8",
});

const guide = JSON.parse(out);
assert.equal(guide.tenant, "iw-customer-zero");
assert.equal(guide.path.startsWith("A"), true);
assert.ok(guide.connect_targets.some((t) => t.connector_id === "pipedrive-openapi"));
assert.ok(guide.connect_targets.some((t) => t.nango_integration_id === "google-mail"));
assert.ok(guide.provider_alias_map["google-mail"] === "gmail");
assert.ok(guide.curl_nango_session.length >= 2);
assert.ok(guide.post_connect_verification.length >= 2);

console.log("p0-6-nango-connect-guide.test.mjs — 7/7 pass");
