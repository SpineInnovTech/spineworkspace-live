#!/usr/bin/env node
import assert from "node:assert/strict";
import {
  D1_PROVIDER_TO_AUDIT,
  normalizeD1Provider,
  withAuditProviders,
} from "./p0-6-provider-aliases.mjs";

assert.equal(normalizeD1Provider("google-mail"), "gmail");
assert.equal(normalizeD1Provider("pipedrive"), "pipedrive-openapi");
assert.equal(normalizeD1Provider("gmail"), "gmail");
assert.equal(normalizeD1Provider("github"), "github");
assert.ok(D1_PROVIDER_TO_AUDIT["google-mail"]);

const rows = withAuditProviders([
  { provider: "google-mail", id: "1" },
  { provider: "pipedrive", id: "2" },
]);
assert.equal(rows[0].audit_provider, "gmail");
assert.equal(rows[1].audit_provider, "pipedrive-openapi");

console.log("p0-6-provider-aliases.test.mjs — 6/6 pass");
