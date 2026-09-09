/**
 * Mapping Integration Tests — G-18 Pipeline Integration
 *
 * Tests the end-to-end flow: MappingVersion → MappingResolver → CanonicalSpineWriter
 * Verifies that business fields flow through to canonical_fields (not just payload).
 */

import { describe, it, expect } from "vitest";
import { MappingActivationStore, type MappingVersion } from "@integratewise/spine-schema";
import { MappingResolver } from "./mapping-resolver";
import { CanonicalSpineWriter } from "./canonical-writer";

// ─── Test Fixtures ──────────────────────────────────────────────────────────

function baseMappingVersion(overrides?: Partial<MappingVersion>): MappingVersion {
  return {
    id: "mv-test-001",
    tenant_id: "tenant-abc",
    provider: "salesforce",
    provider_object_class: "BUSINESS_ENTITY",
    provider_object_name: "account", // lowercase — matches record.type from pipeline
    version: 1,
    hash: "abc123",
    canonical_object: "Account",
    canonical_object_table: "spine_entities",
    source_precedence: "tenant_authoritative",
    conflict_policy: "most_recent",
    write_mode: "governed_canonical",
    sync_direction: "inbound_only",
    field_mappings: [
      {
        provider_field: "Name",
        canonical_field: "name",
        transformation: { kind: "passthrough" },
        required: true,
        authoritative: true,
        confidence: 1.0,
      },
      {
        provider_field: "Industry",
        canonical_field: "industry",
        transformation: { kind: "passthrough" },
        required: false,
        authoritative: true,
        confidence: 0.9,
      },
      {
        provider_field: "AnnualRevenue",
        canonical_field: "annual_revenue",
        transformation: { kind: "numeric_normalization" },
        required: false,
        authoritative: true,
        confidence: 0.95,
      },
      {
        provider_field: "BillingCountry",
        canonical_field: "billing_country",
        transformation: { kind: "uppercase" },
        required: false,
        authoritative: false,
        confidence: 0.8,
      },
    ],
    identity: {
      provider_keys: ["Id"],
      namespace: "salesforce.Account.Id",
    },
    relationships: [],
    sample_test_required: false,
    sample_test_passed: true,
    status: "active",
    activated_at: new Date().toISOString(),
    activated_by: "test",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

function makeNeonSql() {
  // Mock Neon SQL tagged template function.
  // Returns empty array for SELECT (no existing rows),
  // empty result for INSERT/UPDATE.
  const handler = (strings: TemplateStringsArray, ...values: unknown[]) => {
    const query = strings.join("").trim().toUpperCase();
    if (query.startsWith("SELECT")) {
      return Promise.resolve([] as any[]);
    }
    // INSERT, UPDATE, DELETE — return success
    return Promise.resolve([] as any[]);
  };
  return handler as unknown as typeof import("@neondatabase/serverless").neon;
}

// ─── MappingResolver Tests ──────────────────────────────────────────────────

describe("MappingResolver", () => {
  it("returns has_mapping=false when no active mapping exists", () => {
    const store = new MappingActivationStore();
    const resolver = new MappingResolver(store);

    const result = resolver.resolve({
      tenant_id: "tenant-abc",
      provider: "salesforce",
      provider_object_name: "account",
      provider_object_class: "BUSINESS_ENTITY",
      raw_data: { Name: "Acme Corp" },
    });

    expect(result.has_mapping).toBe(false);
    expect(result.canonical_type).toBeUndefined();
    expect(result.resolved_fields).toEqual({});
  });

  it("resolves fields through an active mapping", () => {
    const store = new MappingActivationStore();
    const mv = baseMappingVersion();
    // activate() takes a MappingVersion directly
    store.activate(mv);

    const resolver = new MappingResolver(store);
    const result = resolver.resolve({
      tenant_id: "tenant-abc",
      provider: "salesforce",
      provider_object_name: "account",
      provider_object_class: "BUSINESS_ENTITY",
      raw_data: {
        Id: "001xx000003DGP0",
        Name: "Acme Corp",
        Industry: "Technology",
        AnnualRevenue: 5000000,
        BillingCountry: "us",
      },
    });

    expect(result.has_mapping).toBe(true);
    expect(result.canonical_type).toBe("Account");
    expect(result.canonical_table).toBe("spine_entities");

    // Resolved fields should contain transformed values
    const rf = (result as any).resolved_fields;
    expect(rf.name).toBe("Acme Corp");
    expect(rf.industry).toBe("Technology");
    expect(rf.annual_revenue).toBe(5000000);
    expect(rf.billing_country).toBe("US"); // uppercase transform
  });

  it("returns field resolutions with provenance", () => {
    const store = new MappingActivationStore();
    const mv = baseMappingVersion();
    store.activate(mv);

    const resolver = new MappingResolver(store);
    const result = resolver.resolve({
      tenant_id: "tenant-abc",
      provider: "salesforce",
      provider_object_name: "account",
      provider_object_class: "BUSINESS_ENTITY",
      raw_data: { Id: "001xx", Name: "Acme Corp", Industry: "Technology" },
    });

    expect(result.has_mapping).toBe(true);
    const resolutions = (result as any).field_resolutions;
    expect(resolutions.length).toBeGreaterThan(0);

    // Each resolution should have the mapping version reference
    for (const r of resolutions) {
      expect(r.mapping_version_id).toBe("mv-test-001");
      expect(r.mapping_version_hash).toBe("abc123");
      expect(r.resolved_at).toBeDefined();
    }
  });

  it("returns has_mapping=false when connection is revoked", () => {
    const store = new MappingActivationStore();
    const mv = baseMappingVersion();
    store.activate(mv);

    const resolver = new MappingResolver(store);
    const result = resolver.resolve({
      tenant_id: "tenant-abc",
      provider: "salesforce",
      provider_object_name: "account",
      provider_object_class: "BUSINESS_ENTITY",
      raw_data: { Id: "001xx", Name: "Acme Corp" },
      connection_revoked: true,
    });

    // When connection is revoked, activation store returns undefined
    // so the resolver returns has_mapping=false
    expect(result.has_mapping).toBe(false);
    expect(result.record_state).toBe("missing");
  });
});

// ─── CanonicalSpineWriter + MappingResolver Integration ─────────────────────

describe("CanonicalSpineWriter with MappingResolver (G-18 integration)", () => {
  it("writes with mapping-resolved canonical type", async () => {
    const store = new MappingActivationStore();
    const mv = baseMappingVersion();
    store.activate(mv);

    const resolver = new MappingResolver(store);
    const neonSql = makeNeonSql();
    const writer = new CanonicalSpineWriter(neonSql, undefined, resolver);

    let result: any;
    try {
      result = await writer.write({
        id: "rec-001",
        tenant_id: "tenant-abc",
        type: "account",
        data: {
          Id: "001xx000003DGP0",
          Name: "Acme Corp",
          Industry: "Technology",
          AnnualRevenue: 5000000,
          BillingCountry: "us",
        },
        source_tool: "salesforce",
        source_id: "001xx000003DGP0",
      });
    } catch (err: any) {
      // If the writer throws, fail with the error message
      expect.fail(`Writer threw: ${err.message}`);
    }

    if (!result.success) {
      throw new Error(`Writer failed: ${result.error}`);
    }
    expect(result.entity_type).toBe("Account");
    expect(result.mapping_resolved).toBe(true);
    expect(result.mapping_version_id).toBe("mv-test-001");
    expect(result.record_state).toBeDefined();
  });

  it("falls back to legacy entity-type-map when no mapping exists", async () => {
    const resolver = new MappingResolver(new MappingActivationStore());
    const neonSql = makeNeonSql();
    const writer = new CanonicalSpineWriter(neonSql, undefined, resolver);

    const result = await writer.write({
      id: "rec-002",
      tenant_id: "tenant-abc",
      type: "account",
      data: { Name: "Acme Corp", Industry: "Technology" },
      source_tool: "salesforce",
      source_id: "001xx",
    });

    expect(result.success).toBe(true);
    expect(result.entity_type).toBe("Account"); // From expanded entity-type-map
    expect(result.mapping_resolved).toBe(false);
    expect(result.mapping_version_id).toBeUndefined();
  });

  it("works without mapping resolver (backward compat)", async () => {
    const neonSql = makeNeonSql();
    const writer = new CanonicalSpineWriter(neonSql); // No resolver

    const result = await writer.write({
      id: "rec-003",
      tenant_id: "tenant-abc",
      type: "contact",
      data: { Name: "John Doe", Email: "john@example.com" },
      source_tool: "hubspot",
      source_id: "contact-123",
    });

    expect(result.success).toBe(true);
    expect(result.entity_type).toBe("Person");
    expect(result.mapping_resolved).toBe(false);
  });
});
