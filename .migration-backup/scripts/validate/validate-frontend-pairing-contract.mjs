#!/usr/bin/env node
/**
 * Shared contract check for the Frontend Beacon pairing profile.
 *
 *   node scripts/validate/validate-frontend-pairing-contract.mjs            offline, against the repo contract
 *   node scripts/validate/validate-frontend-pairing-contract.mjs --live     also against the production catalogue
 *   node scripts/validate/validate-frontend-pairing-contract.mjs --print-lock
 *   node scripts/validate/validate-frontend-pairing-contract.mjs --lock <spine-contract.lock.json>
 *
 * The profile may only reference operations the Gateway platform contract
 * publishes. A proposed operation must not exist in that contract, so a
 * proposal can never be mistaken for a served endpoint.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = join(ROOT, "contracts", "frontend-pairing");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const valueOf = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const problems = [];
const warnings = [];
const fail = (message) => problems.push(message);

const profileRaw = readFileSync(join(DIR, "pairing-profile.v1.json"), "utf8");
const profile = JSON.parse(profileRaw);
const schema = JSON.parse(readFileSync(join(DIR, "connection-manifest.schema.json"), "utf8"));
const contract = JSON.parse(
  readFileSync(join(ROOT, "services", "gateway", "src", "platform-contract.json"), "utf8")
);
const profileSha256 = createHash("sha256").update(profileRaw).digest("hex");
const lockDocument = {
  profile: profile.id,
  profileVersion: profile.version,
  profileSha256,
  contractVersion: profile.platformContract.contractVersion,
  source: "SpineInnovTech/spineworkspace-live:contracts/frontend-pairing/pairing-profile.v1.json",
};

if (flag("--print-lock")) {
  console.log(JSON.stringify(lockDocument, null, 2));
  process.exit(0);
}

const key = (op) => `${op.method} ${op.path}`;
const published = new Map(contract.operations.map((op) => [op.operationId, op]));
const publishedRoutes = new Set(contract.operations.map(key));

// 1. Shape and order.
const expectedSteps = ["beacon", "ack", "one-auth", "one-access", "connection-manifest"];
const stepIds = profile.steps.map((step) => step.id);
if (JSON.stringify(stepIds) !== JSON.stringify(expectedSteps)) {
  fail(`steps must be ${expectedSteps.join(" → ")}; found ${stepIds.join(" → ")}`);
}
profile.steps.forEach((step, index) => {
  if (step.order !== index + 1) fail(`step ${step.id}: order must be ${index + 1}`);
});
if (profile.platformContract.contractVersion !== contract.contractVersion) {
  fail(
    `profile targets ${profile.platformContract.contractVersion}; repo contract is ${contract.contractVersion}`
  );
}

// 2. Discovery and sign-in never grant access; only One Access does.
for (const step of profile.steps) {
  const mayGrant = step.id === "one-access";
  if (step.grantsAccess !== mayGrant) fail(`step ${step.id}: grantsAccess must be ${mayGrant}`);
}

// A tenant preference travels only with a bearer credential and is never taken from the browser.
const preference = profile.headers?.tenantPreference;
if (preference) {
  if (!(profile.headers.neverTrustedFromBrowser ?? []).includes(preference.header)) {
    fail(
      `headers.tenantPreference: ${preference.header} must be listed in neverTrustedFromBrowser`
    );
  }
  for (const id of preference.steps ?? []) {
    if (profile.steps.find((step) => step.id === id)?.credential !== "bearer") {
      fail(`headers.tenantPreference: step ${id} does not send a bearer credential`);
    }
  }
}

// 3. Every referenced operation is published with the same method, path and audience.
const manifestStep = profile.steps.find((step) => step.id === "connection-manifest");
const sectionOps = Object.entries(manifestStep?.sections ?? {}).flatMap(([section, ops]) =>
  ops.map((op) => ({ ...op, where: `section ${section}` }))
);
const stepOps = profile.steps.flatMap((step) =>
  (step.operations ?? []).map((op) => ({
    ...op,
    where: `step ${step.id}`,
    credential: step.credential,
  }))
);
const referenced = [...stepOps, ...sectionOps];
for (const op of referenced) {
  const live = published.get(op.operationId);
  if (!live) {
    fail(`${op.where}: ${op.operationId} is not in the platform contract`);
    continue;
  }
  if (live.method !== op.method || live.path !== op.path) {
    fail(`${op.where}: ${op.operationId} is ${key(live)} in the contract, profile says ${key(op)}`);
  }
  if (live.audience !== op.audience) {
    fail(
      `${op.where}: ${op.operationId} audience is ${live.audience}, profile says ${op.audience}`
    );
  }
  if (live.stability === "retired" || live.stability === "deprecated") {
    fail(`${op.where}: ${op.operationId} is ${live.stability}`);
  }
  // A credential-less step may only call operations that need no authentication.
  if (op.credential === "none" && live.access?.authentication !== "none") {
    fail(`${op.where}: ${op.operationId} requires authentication but the step sends none`);
  }
}

// 4. Manifest reads are published GETs listed in a section.
const sectionIds = new Set(sectionOps.map((op) => op.operationId));
for (const id of manifestStep?.manifestReads ?? []) {
  if (!sectionIds.has(id)) fail(`manifestReads: ${id} is not listed in any section`);
  if (published.get(id)?.method !== "GET") fail(`manifestReads: ${id} must be a GET`);
}

// 5. Proposals stay proposals.
for (const op of profile.proposedOperations ?? []) {
  if (op.status !== "proposed") fail(`proposed operation ${key(op)} must have status "proposed"`);
  if (publishedRoutes.has(key(op)))
    fail(`${key(op)} is published; move it out of proposedOperations`);
}
const servedModes = (
  profile.steps.find((step) => step.id === "one-auth")?.handoffModes ?? []
).filter((mode) => mode.status === "served");
if (servedModes.length === 0) fail("one-auth: at least one handoff mode must be served");

// 6. Schema agrees with the profile and carries no credential field.
if (schema.$id !== "spineworkspace-frontend-connection-manifest.v1")
  fail("manifest schema $id changed");
const schemaStates = schema.properties.pairing.properties.state.enum;
for (const state of [...profile.failureStates, "paired"]) {
  if (!schemaStates.includes(state)) fail(`manifest schema is missing pairing state ${state}`);
}
const schemaSteps = schema.properties.pairing.properties.steps.items.properties.id.enum;
if (JSON.stringify(schemaSteps) !== JSON.stringify(expectedSteps))
  fail("manifest schema step ids differ from the profile");
const credentialKey =
  /"(authorization|access_?token|refresh_?token|session_?token|credential|cookie|secret|password)"\s*:/i;
if (credentialKey.test(JSON.stringify(schema.properties)))
  fail("manifest schema must not define a credential field");
// The lock a frontend prints must be accepted where the manifest carries it.
const lockSchema = schema.properties.frontend.properties.contractLock;
for (const field of Object.keys(lockDocument)) {
  if (!(field in lockSchema.properties))
    fail(`manifest schema contractLock rejects --print-lock field ${field}`);
}
for (const field of lockSchema.required) {
  if (!(field in lockDocument)) fail(`--print-lock omits required contractLock field ${field}`);
}

// 7. Optional: a frontend's lock file matches this profile.
const lockPath = valueOf("--lock");
if (lockPath) {
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  if (lock.profileSha256 !== profileSha256) {
    fail(
      `lock ${lockPath} pins ${String(lock.profileSha256).slice(0, 12)}…; profile is ${profileSha256.slice(0, 12)}…`
    );
  }
  if (lock.contractVersion !== profile.platformContract.contractVersion) {
    fail(`lock ${lockPath} pins contract ${lock.contractVersion}`);
  }
}

// 8. Optional: the production Gateway serves the required operations.
if (flag("--live")) {
  const origin = (valueOf("--origin") ?? "https://gateway.spineworkspace.com").replace(/\/+$/, "");
  try {
    const catalogue = await (
      await fetch(`${origin}/api/v1/platform`, { signal: AbortSignal.timeout(15000) })
    ).json();
    const endpoints = await (
      await fetch(`${origin}/api/v1/platform/endpoints`, { signal: AbortSignal.timeout(20000) })
    ).json();
    const served = new Map((endpoints.operations ?? []).map((op) => [op.operationId, op]));
    if (catalogue.contractVersion !== profile.platformContract.contractVersion) {
      fail(`live contract is ${catalogue.contractVersion}`);
    }
    for (const op of referenced) {
      const live = served.get(op.operationId);
      if (live && key(live) === key(op)) continue;
      if (op.required)
        fail(`live: required ${op.operationId} (${key(op)}) is not served by ${origin}`);
      else warnings.push(`live: optional ${op.operationId} is not served by ${origin}`);
    }
    console.log(
      `live: ${origin} serves ${endpoints.operations?.length ?? 0} operations, contract ${catalogue.contractVersion}`
    );
  } catch (error) {
    fail(
      `live: could not read ${origin} (${error instanceof Error ? error.message : String(error)})`
    );
  }
}

for (const warning of warnings) console.warn(`! ${warning}`);
if (problems.length > 0) {
  console.error("✗ frontend pairing contract violations:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(
  `✓ frontend pairing contract clean — ${profile.id} ${profile.version}, ${new Set(referenced.map((op) => op.operationId)).size} operations, sha256 ${profileSha256.slice(0, 12)}…`
);
