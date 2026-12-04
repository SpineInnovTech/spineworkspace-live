// Turns a verification report into a sanitized attestation the marketplace can consume.
//
// The marketplace gate requires an evidence level plus explicit predicates. This
// module is the only place that maps a local verification report onto those
// claims, and it refuses to inflate: a candidate-fixture run is level 1, a
// production entry smoke is level 2, and nothing reaches level 3 unless the
// report says an authenticated journey was actually verified.
//
// Credentials and private execution detail stay here. Only the attestation
// travels, and it carries no secrets.
import { createHash } from "node:crypto";

export const LEVELS = {
  1: "discovered",
  2: "deployed",
  3: "authenticated",
  4: "bound",
  5: "executable",
  6: "operationally-verified",
};

export const PREDICATES = {
  "contract-verified": "The observed tool or operation set matches the published contract.",
  "tenant-isolation": "A second tenant was refused access to this resource.",
  "governance-enforced": "A disallowed operation was blocked by policy, not by the client.",
  "readback-verified": "The provider result was read back and reconciled, not merely accepted.",
  "credential-scope": "The credential was shown to be tenant-scoped and independently revocable.",
  "usage-recorded": "The invocation produced a usage record attributable to the tenant.",
};

export const PROFILES = ["development", "customer_zero", "external"];

// What each verification scope can establish on its own, with no further claim.
const SCOPE_LEVEL = {
  "candidate-fixtures": 1,
  "production-entry-smoke": 2,
};

const SECRET_VALUE = /^(bearer\s+\S{8,}|sk-[a-z0-9]{8,}|gh[psu]_[a-z0-9]{8,})$/iu;
const SECRET_KEY = /(token|secret|password|credential|api[_-]?key)/iu;

const iso = (value) => new Date(value).toISOString();

function assertNoSecrets(node, path = "attestation") {
  if (node === null || typeof node !== "object") {
    if (typeof node === "string" && SECRET_VALUE.test(node.trim())) {
      throw new Error(`Refusing to attest a credential-shaped value at ${path}`);
    }
    return;
  }
  for (const [key, value] of Object.entries(node)) {
    if (SECRET_KEY.test(key) && typeof value === "string" && value.length > 0) {
      throw new Error(`Refusing to attest a key named like a credential at ${path}.${key}`);
    }
    assertNoSecrets(value, `${path}.${key}`);
  }
}

export function buildAttestation({
  report,
  packageId,
  profile,
  claims = [],
  ttlHours = 24,
  observedAt = report?.finishedAt ?? report?.startedAt,
} = {}) {
  if (!report || typeof report !== "object") throw new Error("A verification report is required");
  if (!SCOPE_LEVEL[report.scope]) throw new Error(`Unknown verification scope: ${report.scope}`);
  if (!/^[a-z0-9][a-z0-9_-]*$/u.test(packageId ?? ""))
    throw new Error(`Invalid package id: ${packageId}`);
  if (!PROFILES.includes(profile)) throw new Error(`Unknown profile: ${profile}`);
  if (!observedAt) throw new Error("The report carries no observation time");
  if (report.status !== "passed") {
    throw new Error(`Refusing to attest an unpassed verification report: ${report.status}`);
  }

  const baseLevel = SCOPE_LEVEL[report.scope];
  const authenticated =
    report.authenticatedJourney === "verified" || report.authenticatedJourney === "passed";

  // Every claim names the predicate it supports and the evidence it rests on.
  const predicates = [];
  for (const claim of claims) {
    if (!PREDICATES[claim.predicate]) throw new Error(`Unknown predicate: ${claim.predicate}`);
    if (!authenticated) {
      throw new Error(
        `Predicate ${claim.predicate} needs an authenticated journey, which this report does not record`
      );
    }
    if (!Array.isArray(claim.evidenceRefs) || claim.evidenceRefs.length === 0) {
      throw new Error(`Predicate ${claim.predicate} needs at least one evidence reference`);
    }
    if (claim.profile && claim.profile !== profile) {
      throw new Error(
        `Predicate ${claim.predicate} was evidenced for ${claim.profile}, not ${profile}`
      );
    }
    predicates.push({ predicate: claim.predicate, evidenceRefs: [...claim.evidenceRefs] });
  }

  // Authentication is the ceiling this module can observe on its own; binding,
  // execution and operational proof come from reports that record them explicitly.
  const reported = Number.isInteger(report.highestObservedLevel)
    ? Math.min(Math.max(report.highestObservedLevel, 3), 6)
    : 3;
  const level = authenticated ? reported : baseLevel;
  const attestation = {
    version: "spine-attestation.v1",
    packageId,
    profile,
    level,
    levelName: LEVELS[level],
    predicates: predicates.map((claim) => claim.predicate).sort(),
    predicateEvidence: predicates,
    scope: report.scope,
    sourceCommit: report.sourceCommit ?? null,
    workingTree: report.workingTree ?? "unknown",
    reportStatus: report.status,
    reportDigest: `sha256:${createHash("sha256")
      .update(JSON.stringify(report.steps ?? []))
      .digest("hex")}`,
    observedAt: iso(observedAt),
    expiresAt: iso(new Date(observedAt).getTime() + ttlHours * 3600_000),
    // Anything the report could not establish is carried forward, not dropped.
    notEstablished: {
      authenticatedJourney: report.authenticatedJourney ?? "unknown",
      productionReadiness: report.productionReadiness ?? "not_established",
      pendingAcceptance: [...(report.pendingAcceptance ?? [])],
    },
  };
  assertNoSecrets(attestation);
  return attestation;
}

export function validateAttestation(attestation) {
  if (attestation?.version !== "spine-attestation.v1") throw new Error("Not a spine attestation");
  if (!PROFILES.includes(attestation.profile))
    throw new Error(`Unknown profile: ${attestation.profile}`);
  if (!LEVELS[attestation.level]) throw new Error(`Unknown level: ${attestation.level}`);
  if (!SCOPE_LEVEL[attestation.scope]) throw new Error(`Unknown scope: ${attestation.scope}`);
  for (const predicate of attestation.predicates ?? []) {
    if (!PREDICATES[predicate]) throw new Error(`Unknown predicate: ${predicate}`);
  }
  const expiry = Date.parse(attestation.expiresAt);
  if (!Number.isFinite(expiry)) throw new Error("Attestation has no valid expiry");
  if (expiry <= Date.parse(attestation.observedAt))
    throw new Error("Attestation expires before it was observed");
  if (
    attestation.level >= 3 &&
    !(
      attestation.notEstablished?.authenticatedJourney === "verified" ||
      attestation.notEstablished?.authenticatedJourney === "passed"
    )
  ) {
    throw new Error("Level 3 or above requires a verified authenticated journey");
  }
  assertNoSecrets(attestation);
  return attestation;
}
