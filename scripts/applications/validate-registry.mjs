#!/usr/bin/env node
// Application Registry validator — dependency-free, like the other validators
// under scripts/validate.
//
//   node scripts/applications/validate-registry.mjs          validate config/applications/*.json
//   node scripts/applications/validate-registry.mjs --list   print the registered applications
//
// Registration, credential availability, authorization, tenant binding and
// operational verification are independent facts. This validator refuses to let
// one stand in for another, and refuses any record that carries a credential
// value instead of a reference. The shape is documented in schema.json; the
// checks below are the authority, because the repository does not ship a JSON
// Schema runtime and adding one for this is not worth a dependency.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const REGISTRY_DIR = "config/applications";

const TYPES = [
  "oauth-app",
  "api-app",
  "service-account",
  "machine-identity",
  "webhook",
  "host-app",
];
const ENVIRONMENTS = ["dev", "test", "staging", "prod"];
const PROFILES = ["development", "customer_zero", "external"];
const METHODS = [
  "oauth2-authorization-code",
  "oauth2-client-credentials",
  "api-token",
  "github-app-installation",
  "bitbucket-oauth-consumer",
  "workload-identity",
  "webhook-signature",
  "none",
];
const STATES = [
  "proposed",
  "registered",
  "authorized",
  "active",
  "suspended",
  "revoked",
  "retired",
];
const VERIFICATIONS = ["not_verified", "authorized", "invoked", "revoked-verified"];
const BINDING_STATES = ["unbound", "pending", "bound", "revoked"];
const REF = /^(infisical|vault|keychain|secret-ref):\/\/[A-Za-z0-9_./-]+$/u;
const SECRET_VALUE =
  /^(sk-[A-Za-z0-9]{12,}|gh[pousr]_[A-Za-z0-9]{12,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+)$/u;

export function loadRecords(root = ROOT) {
  const dir = join(root, REGISTRY_DIR);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json") && name !== "schema.json")
    .sort()
    .map((name) => ({
      file: `${REGISTRY_DIR}/${name}`,
      record: JSON.parse(readFileSync(join(dir, name), "utf8")),
    }));
}

function checkShape(file, record) {
  const problems = [];
  const fail = (message) => problems.push(`${file}: ${message}`);

  if (!/^[a-z0-9][a-z0-9-]{2,63}$/u.test(record.id ?? ""))
    fail("id must be lowercase-hyphenated, 3-64 chars");
  if (typeof record.name !== "string" || record.name.trim() === "") fail("name is required");
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/u.test(record.provider ?? "")) fail("provider is required");
  if (typeof record.owner !== "string" || record.owner.trim() === "") fail("owner is required");
  if (!TYPES.includes(record.type)) fail(`type must be one of ${TYPES.join(", ")}`);
  if (!ENVIRONMENTS.includes(record.environment))
    fail(`environment must be one of ${ENVIRONMENTS.join(", ")}`);
  if (!Array.isArray(record.allowedProfiles) || record.allowedProfiles.length === 0) {
    fail("allowedProfiles must list at least one profile");
  } else {
    for (const profile of record.allowedProfiles) {
      if (!PROFILES.includes(profile)) fail(`unknown profile ${profile}`);
    }
  }
  if (!STATES.includes(record.lifecycle?.state))
    fail(`lifecycle.state must be one of ${STATES.join(", ")}`);
  if (!VERIFICATIONS.includes(record.verification?.status)) {
    fail(`verification.status must be one of ${VERIFICATIONS.join(", ")}`);
  }

  const auth = record.authentication ?? {};
  if (!METHODS.includes(auth.method))
    fail(`authentication.method must be one of ${METHODS.join(", ")}`);
  if (auth.secretRef !== undefined) {
    if (typeof auth.secretRef !== "string" || !REF.test(auth.secretRef)) {
      fail(
        "authentication.secretRef must be a reference (infisical://, vault://, keychain://, secret-ref://)"
      );
    } else if (SECRET_VALUE.test(auth.secretRef.trim())) {
      fail("authentication.secretRef looks like a credential value, not a reference");
    }
  }
  if (auth.redirectUris !== undefined) {
    if (!Array.isArray(auth.redirectUris) || auth.redirectUris.length === 0)
      fail("redirectUris must be a non-empty array");
    else
      for (const uri of auth.redirectUris)
        if (!/^https:\/\/\S+$/u.test(uri)) fail(`redirectUris entry is not https: ${uri}`);
  }
  if (auth.method === "oauth2-authorization-code") {
    if (!auth.clientId) fail("oauth2-authorization-code requires authentication.clientId");
    if (!Array.isArray(auth.scopes) || auth.scopes.length === 0)
      fail("oauth2-authorization-code requires scopes");
    if (!Array.isArray(auth.redirectUris) || auth.redirectUris.length === 0)
      fail("oauth2-authorization-code requires redirectUris");
  }
  if (
    ["api-token", "oauth2-client-credentials", "bitbucket-oauth-consumer"].includes(auth.method) &&
    !auth.secretRef
  ) {
    fail(`${auth.method} requires authentication.secretRef`);
  }
  for (const [index, binding] of (record.bindings ?? []).entries()) {
    if (!BINDING_STATES.includes(binding?.status))
      fail(`bindings[${index}].status is not a valid binding state`);
    if (!binding?.scope) fail(`bindings[${index}].scope is required`);
  }
  return problems;
}

/** Semantic rules that a shape check cannot express. */
export function checkRecord({ file, record }) {
  const problems = [];
  const auth = record.authentication ?? {};
  const state = record.lifecycle?.state;
  const verification = record.verification?.status;

  if (state === "active" && verification === "not_verified") {
    problems.push(`${file}: lifecycle.state is active but verification.status is not_verified`);
  }
  if (verification === "invoked" && !record.verification?.evidenceRef) {
    problems.push(`${file}: verification.status invoked requires verification.evidenceRef`);
  }
  for (const [index, binding] of (record.bindings ?? []).entries()) {
    if (binding.status === "bound" && !binding.evidenceRef) {
      problems.push(`${file}: bindings[${index}] is bound without evidenceRef`);
    }
  }
  const customerFacing = (record.allowedProfiles ?? []).some(
    (profile) => profile !== "development"
  );
  if (customerFacing && state === "active" && (record.bindings ?? []).length === 0) {
    problems.push(`${file}: active and customer-facing with no binding record`);
  }
  if (record.environment === "dev" && customerFacing) {
    problems.push(`${file}: environment dev cannot be allowed for customer profiles`);
  }
  if (auth.method === "none" && record.type !== "host-app" && record.type !== "webhook") {
    problems.push(
      `${file}: authentication.method none is only valid for a host application or webhook`
    );
  }
  return problems;
}

export function validateRegistry({ root = ROOT } = {}) {
  const records = loadRecords(root);
  const problems = [];
  const ids = new Map();
  for (const entry of records) {
    const id = entry.record?.id;
    if (ids.has(id))
      problems.push(`${entry.file}: duplicate application id ${id} (also in ${ids.get(id)})`);
    ids.set(id, entry.file);
    problems.push(...checkShape(entry.file, entry.record));
    problems.push(...checkRecord(entry));
  }
  return { records, problems };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { records, problems } = validateRegistry();
  if (process.argv.includes("--list")) {
    for (const { record } of records) {
      console.log(
        `${record.id}\t${record.type}\t${record.lifecycle.state}\t${record.verification.status}`
      );
    }
  }
  if (problems.length === 0) {
    console.log(`Application registry OK — ${records.length} record(s) valid.`);
  } else {
    for (const problem of problems) console.error(`✗ ${problem}`);
    process.exit(1);
  }
}
