import assert from "node:assert/strict";
import test from "node:test";
import { buildAttestation, LEVELS, PREDICATES, validateAttestation } from "./attestation.mjs";

const baseReport = (overrides = {}) => ({
  scope: "production-entry-smoke",
  status: "passed",
  startedAt: "2026-12-02T09:00:00.000Z",
  finishedAt: "2026-12-02T09:04:00.000Z",
  sourceCommit: "5a45796",
  workingTree: "clean",
  authenticatedJourney: "not_verified",
  productionReadiness: "not_established",
  pendingAcceptance: ["fresh signup", "authorized consent"],
  steps: [{ label: "public entry smoke", status: "passed", exitCode: 0 }],
  ...overrides,
});

test("an unauthenticated smoke run can only attest deployment", () => {
  const attestation = buildAttestation({
    report: baseReport(),
    packageId: "spine-tools-mcp",
    profile: "external",
  });
  assert.equal(attestation.level, 2);
  assert.equal(attestation.levelName, LEVELS[2]);
  assert.deepEqual(attestation.predicates, []);
  assert.equal(attestation.notEstablished.authenticatedJourney, "not_verified");
  assert.equal(attestation.notEstablished.productionReadiness, "not_established");
  assert.deepEqual(attestation.notEstablished.pendingAcceptance, [
    "fresh signup",
    "authorized consent",
  ]);
  validateAttestation(attestation);
});

test("candidate fixtures attest nothing above discovery", () => {
  const attestation = buildAttestation({
    report: baseReport({ scope: "candidate-fixtures" }),
    packageId: "spine-tools-mcp",
    profile: "development",
  });
  assert.equal(attestation.level, 1);
  assert.equal(attestation.levelName, LEVELS[1]);
});

test("a predicate without an authenticated journey is refused", () => {
  assert.throws(
    () =>
      buildAttestation({
        report: baseReport(),
        packageId: "spine-tools-mcp",
        profile: "external",
        claims: [{ predicate: "tenant-isolation", evidenceRefs: ["docs/evidence/x.md"] }],
      }),
    /needs an authenticated journey/
  );
});

test("a predicate without evidence, or for another profile, is refused", () => {
  const report = baseReport({ authenticatedJourney: "verified" });
  assert.throws(
    () =>
      buildAttestation({
        report,
        packageId: "spine-tools-mcp",
        profile: "external",
        claims: [{ predicate: "tenant-isolation", evidenceRefs: [] }],
      }),
    /at least one evidence reference/
  );
  assert.throws(
    () =>
      buildAttestation({
        report,
        packageId: "spine-tools-mcp",
        profile: "external",
        claims: [{ predicate: "tenant-isolation", evidenceRefs: ["e"], profile: "development" }],
      }),
    /was evidenced for development/
  );
  assert.throws(
    () =>
      buildAttestation({
        report,
        packageId: "spine-tools-mcp",
        profile: "external",
        claims: [{ predicate: "vibes", evidenceRefs: ["e"] }],
      }),
    /Unknown predicate/
  );
});

test("an authenticated journey raises the level, and an observed level caps it", () => {
  const authenticated = buildAttestation({
    report: baseReport({ authenticatedJourney: "verified" }),
    packageId: "spine-tools-mcp",
    profile: "customer_zero",
  });
  assert.equal(authenticated.level, 3);

  const executed = buildAttestation({
    report: baseReport({ authenticatedJourney: "verified", highestObservedLevel: 5 }),
    packageId: "spine-tools-mcp",
    profile: "customer_zero",
    claims: [
      {
        predicate: "contract-verified",
        evidenceRefs: ["docs/evidence/2026-12-02/mcp-tools-list.json"],
      },
    ],
  });
  assert.equal(executed.level, 5);
  assert.deepEqual(executed.predicates, ["contract-verified"]);
  validateAttestation(executed);
});

test("an unpassed report, a bad package id, an unknown profile and a missing expiry are refused", () => {
  assert.throws(
    () =>
      buildAttestation({
        report: baseReport({ status: "failed" }),
        packageId: "a",
        profile: "external",
      }),
    /unpassed/
  );
  assert.throws(
    () => buildAttestation({ report: baseReport(), packageId: "Bad Id", profile: "external" }),
    /Invalid package id/
  );
  assert.throws(
    () => buildAttestation({ report: baseReport(), packageId: "a", profile: "admin" }),
    /Unknown profile/
  );
  assert.throws(
    () =>
      buildAttestation({
        report: baseReport({ scope: "nonsense" }),
        packageId: "a",
        profile: "external",
      }),
    /Unknown verification scope/
  );

  const attestation = buildAttestation({
    report: baseReport(),
    packageId: "a",
    profile: "external",
    ttlHours: 24,
  });
  assert.throws(
    () => validateAttestation({ ...attestation, expiresAt: attestation.observedAt }),
    /expires before/
  );
  assert.throws(
    () => validateAttestation({ ...attestation, predicates: ["invented"] }),
    /Unknown predicate/
  );
  assert.equal(attestation.expiresAt, "2026-12-03T09:04:00.000Z");
});

test("a credential-shaped value never reaches an attestation", () => {
  assert.throws(
    () =>
      buildAttestation({
        report: baseReport({ authenticatedJourney: "verified" }),
        packageId: "a",
        profile: "external",
        claims: [{ predicate: "contract-verified", evidenceRefs: ["Bearer abcdefgh12345678"] }],
      }),
    /credential-shaped/
  );
  const attestation = buildAttestation({
    report: baseReport(),
    packageId: "a",
    profile: "external",
  });
  assert.throws(
    () =>
      validateAttestation({
        ...attestation,
        predicateEvidence: [{ predicate: "x", evidenceRefs: ["sk-abcdefgh12345"] }],
      }),
    /credential-shaped/
  );
});

test("the predicate vocabulary matches the marketplace gate", () => {
  assert.deepEqual(Object.keys(PREDICATES).sort(), [
    "contract-verified",
    "credential-scope",
    "governance-enforced",
    "readback-verified",
    "tenant-isolation",
    "usage-recorded",
  ]);
  assert.deepEqual(Object.values(LEVELS), [
    "discovered",
    "deployed",
    "authenticated",
    "bound",
    "executable",
    "operationally-verified",
  ]);
});
