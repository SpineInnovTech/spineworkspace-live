// packages/spine-schema/src/mapping-activation-lifecycle.test.ts
//
// G-18 (Remaining item): "Add mapping activation lifecycle tests
// (register -> activate -> retire -> stale degradation)."
//
// mapping-plane.test.ts already proves the standalone invariants (immutability,
// sample-test gate, one-active-version-per-key, conflict resolution, revocation
// degradation). This file walks the *full lifecycle* of a single mapping key as
// a sequence, which is what the register calls for:
//
//   draft (register)  →  sample_passed  →  active (activate)  →  retired (retire)
//                                                        └→ stale resolution after retirement
//                                                        └→ stale resolution on connection revocation
//                                                        └→ supersede: activate v2 after retiring v1

import { describe, expect, it } from "vitest";

import {
  MappingActivationStore,
  evaluateSampleTest,
  hashMappingVersion,
  resolveRecord,
  validateMappingVersion,
} from "./mapping-plane.js";

import type { MappingVersion } from "./mapping.js";

const NOW = "2026-09-06T12:00:00.000Z";
const LATER = "2026-09-06T13:00:00.000Z";

function draftMapping(overrides: Partial<MappingVersion> = {}): MappingVersion {
  const base: MappingVersion = {
    id: "mpv_lifecycle_1",
    tenant_id: "tnt_lifecycle",
    provider: "salesforce",
    provider_object_class: "BUSINESS_ENTITY",
    provider_object_name: "Account",
    version: 1,
    hash: "",
    canonical_object: "Organization",
    canonical_object_table: "spine.entities",
    source_precedence: "tenant_authoritative",
    conflict_policy: "most_recent",
    write_mode: "governed_canonical",
    sync_direction: "inbound_only",
    field_mappings: [
      {
        provider_field: "Name",
        canonical_field: "Organization.name",
        transformation: { kind: "passthrough" },
        required: true,
        authoritative: true,
        confidence: 1,
      },
    ],
    identity: { provider_keys: ["Id"], namespace: "salesforce.Account.Id" },
    relationships: [],
    sample_test_required: true,
    sample_test_passed: false,
    status: "draft",
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
  base.hash = hashMappingVersion(base);
  return base;
}

describe("G-18: mapping activation lifecycle (register → activate → retire → stale)", () => {
  it("walks a draft through the full lifecycle to a resolving active mapping", () => {
    const store = new MappingActivationStore();

    // ── 1. REGISTER: a draft is structurally valid but not yet activatable ──
    const draft = draftMapping();
    expect(validateMappingVersion(draft).valid).toBe(true);
    expect(draft.status).toBe("draft");
    // The draft has not passed its sample test — it must not be resolvable yet.
    expect(store.resolve("tnt_lifecycle", "salesforce", "BUSINESS_ENTITY", "Account")).toBeUndefined();

    // ── 2. SAMPLE GATE: the draft passes the sample test ──────────────────
    const sample = evaluateSampleTest(draft, {
      records: [{ Name: "Acme" }, { Name: "Globex" }],
    });
    expect(sample.passed).toBe(true);
    const samplePassed = draftMapping({
      status: "sample_passed",
      sample_test_passed: true,
      sample_test_at: NOW,
      sample_test_record_count: sample.record_count,
    });
    expect(validateMappingVersion(samplePassed).valid).toBe(true);

    // ── 3. ACTIVATE: becomes the one active version for the key ───────────
    const active = draftMapping({
      status: "active",
      sample_test_passed: true,
      activated_at: NOW,
      activated_by: "user-1",
    });
    store.activate(active);
    const activation = store.resolve("tnt_lifecycle", "salesforce", "BUSINESS_ENTITY", "Account");
    expect(activation).toBeDefined();
    expect(activation?.mapping_version.id).toBe("mpv_lifecycle_1");

    // A record resolves cleanly through the active mapping.
    const resolved = resolveRecord({
      activation: activation!,
      provider_record: { Name: "Acme" },
      now: NOW,
    });
    expect(resolved.record_state).toBe("resolved");
    expect(resolved.resolutions[0].value).toBe("Acme");

    // ── 4. RETIRE: the key returns to no-active and records the retired id ─
    store.retire(active, "superseded", "user-1", LATER);
    expect(active.status).toBe("retired");
    expect(active.retired_at).toBe(LATER);
    // Post-retirement, the key resolves to nothing.
    expect(store.resolve("tnt_lifecycle", "salesforce", "BUSINESS_ENTITY", "Account")).toBeUndefined();
  });

  it("degrades resolutions to stale after the mapping is retired", () => {
    const store = new MappingActivationStore();
    const active = draftMapping({ status: "active", sample_test_passed: true });
    store.activate(active);
    const activation = store.resolve("tnt_lifecycle", "salesforce", "BUSINESS_ENTITY", "Account")!;

    // Retiring mutates the version status to "retired". Resolving a record
    // against the (now retired) activation must degrade to stale, not resolve.
    store.retire(active, "connector removed", "user-1", LATER);
    const result = resolveRecord({
      activation,
      provider_record: { Name: "Acme" },
      now: LATER,
    });
    expect(result.mapping_retired).toBe(true);
    expect(result.record_state).toBe("stale");
    expect(result.resolutions[0].state).toBe("stale");
    expect(result.resolutions[0].value).toBe(null);
  });

  it("degrades resolutions to stale when the connection is revoked", () => {
    const store = new MappingActivationStore();
    const active = draftMapping({ status: "active", sample_test_passed: true });
    store.activate(active);
    const activation = store.resolve("tnt_lifecycle", "salesforce", "BUSINESS_ENTITY", "Account")!;

    const result = resolveRecord({
      activation,
      provider_record: { Name: "Acme" },
      connection_revoked: true,
      now: LATER,
    });
    expect(result.record_state).toBe("stale");
    expect(result.resolutions[0].state).toBe("stale");
    expect(result.resolutions[0].state_reason).toContain("revoked");
  });

  it("supports supersession: activate v2 only after retiring v1", () => {
    const store = new MappingActivationStore();
    const v1 = draftMapping({ id: "mpv_v1", version: 1, status: "active", sample_test_passed: true });
    const v2 = draftMapping({
      id: "mpv_v2",
      version: 2,
      status: "active",
      sample_test_passed: true,
      hash: "v2-hash",
    });

    store.activate(v1);
    // Cannot overwrite a live version — must retire first.
    expect(() => store.activate(v2)).toThrow(/Refusing to overwrite/);

    store.retire(v1, "replaced by v2", "user-1", LATER);
    store.activate(v2);

    const activation = store.resolve("tnt_lifecycle", "salesforce", "BUSINESS_ENTITY", "Account");
    expect(activation?.mapping_version.id).toBe("mpv_v2");
    expect(activation?.mapping_version.version).toBe(2);
    // The retired v1 id is tracked for fallback / audit.
    expect(activation?.retired_version_ids).toContain("mpv_v1");
  });
});
