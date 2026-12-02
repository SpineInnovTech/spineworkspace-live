import { describe, expect, it } from "vitest";
import {
  observationToCanonical,
  persistInfrastructureObservation,
  type InfrastructureObservation,
} from "./observation";

const WORKSPACE = "ws-engineering";
const base = (overrides: Partial<InfrastructureObservation> = {}): InfrastructureObservation => ({
  tenantId: "tenant-internal",
  provider: "cloudflare",
  observedAt: "2026-12-02T11:35:52.438Z",
  evidenceRef: "cloudflare:deployment:3b26d866-5d8a-4c62-9471-ea356ae8d8fa",
  resource: { kind: "worker", externalId: "spineworkspace-hermes", name: "Spine Hermes runtime" },
  deployment: {
    id: "3b26d866-5d8a-4c62-9471-ea356ae8d8fa",
    versionId: "c5495e39",
    deployedAt: "2026-12-02T11:06:08.284Z",
    percentage: 100,
  },
  dependencies: [
    { kind: "dependency", externalId: "spineworkspace-pipeline" },
    { kind: "dependency", externalId: "spineworkspace-govern" },
  ],
  attributes: { bindingCount: 18, secretBindingCount: 2, metadataReadback: true },
  ...overrides,
});

describe("infrastructure observation → canonical context", () => {
  it("maps a readback to Assets and depends_on edges without inventing a new root type", async () => {
    const result = await observationToCanonical(base(), WORKSPACE);
    expect(result.records).toHaveLength(3);
    expect(result.records.map((record) => record.type)).toEqual(["worker", "service", "service"]);
    expect(result.records[0].data).toMatchObject({
      name: "Spine Hermes runtime",
      resource_kind: "worker",
      provider: "cloudflare",
      external_id: "spineworkspace-hermes",
      bindingCount: 18,
      metadataReadback: true,
      deployment: { versionId: "c5495e39", percentage: 100 },
    });
    // A dependency's own attributes are never borrowed from the subject.
    expect(result.records[1].data).not.toHaveProperty("bindingCount");
    expect(result.relationships).toHaveLength(2);
    expect(result.relationships.every((edge) => edge.relationType === "depends_on")).toBe(true);
    expect(result.relationships.every((edge) => edge.fromType === "Asset")).toBe(true);
    expect(new Set(result.relationships.map((edge) => edge.toCanonicalId)).size).toBe(2);
  });

  it("collapses a repeated dependency into one edge", async () => {
    const result = await observationToCanonical(
      base({
        dependencies: [
          { kind: "dependency", externalId: "spineworkspace-pipeline" },
          { kind: "service", externalId: "spineworkspace-pipeline" },
        ],
      }),
      WORKSPACE
    );
    expect(result.records).toHaveLength(3);
    expect(result.relationships).toHaveLength(1);
  });

  it("replays identical observations to identical intake identities", async () => {
    const first = await observationToCanonical(base(), WORKSPACE);
    const replay = await observationToCanonical(base(), WORKSPACE);
    expect(replay.events).toEqual(first.events);
    expect(replay.relationships).toEqual(first.relationships);
  });

  it("treats a new readback of the same Worker as a new version, not a new Asset", async () => {
    const first = await observationToCanonical(base(), WORKSPACE);
    const next = await observationToCanonical(
      base({
        evidenceRef: "cloudflare:deployment:next",
        deployment: { id: "next", deployedAt: "2026-12-02T12:00:00.000Z" },
      }),
      WORKSPACE
    );
    // The edge survives the new readback; only its provenance moves forward.
    expect(
      next.relationships.map(({ fromCanonicalId, toCanonicalId, relationType }) => ({
        fromCanonicalId,
        toCanonicalId,
        relationType,
      }))
    ).toEqual(
      first.relationships.map(({ fromCanonicalId, toCanonicalId, relationType }) => ({
        fromCanonicalId,
        toCanonicalId,
        relationType,
      }))
    );
    expect(next.relationships[0].metadata.evidence_ref).toBe("cloudflare:deployment:next");
    const subject = (result: typeof first) => result.records[0];
    expect(subject(next).id).toBe(subject(first).id);
    expect(next.events[subject(next).id].id).not.toBe(first.events[subject(first).id].id);
  });

  it("keeps tenants apart even when the provider identifier is the same", async () => {
    const a = await observationToCanonical(base(), WORKSPACE);
    const b = await observationToCanonical(base({ tenantId: "tenant-other" }), WORKSPACE);
    expect(b.relationships[0].fromCanonicalId).not.toBe(a.relationships[0].fromCanonicalId);
  });

  it("fails closed on a secret-shaped attribute key instead of storing or dropping it", async () => {
    await expect(
      observationToCanonical(base({ attributes: { apiToken: "abc" } } as never), WORKSPACE)
    ).rejects.toThrow(/attribute_secret_shaped:apiToken/);
    await expect(
      observationToCanonical(base({ attributes: { oauth_secret_ref: "x" } } as never), WORKSPACE)
    ).rejects.toThrow(/attribute_secret_shaped:oauth_secret_ref/);
    // A harmless key still passes, so the guard is a filter, not a blanket refusal.
    const ok = await observationToCanonical(
      base({ attributes: { readbackMode: "metadata" } }),
      WORKSPACE
    );
    expect((ok.records[0].data as Record<string, unknown>).readbackMode).toBe("metadata");
  });

  it("surfaces an unconfirmed canonical write instead of reporting an observation", async () => {
    const calls: string[] = [];
    await expect(
      persistInfrastructureObservation(
        {
          write: async (record) => {
            calls.push(record.id);
            return { success: false, version: 0, error: "canonical_intake_commit_unconfirmed" };
          },
          upsertRelationship: async () => true,
        },
        base(),
        WORKSPACE
      )
    ).rejects.toThrow(/canonical_write_failed:infra:cloudflare:worker:spineworkspace-hermes/);
    // The dependency writes never run after a failed admission.
    expect(calls).toEqual(["infra:cloudflare:worker:spineworkspace-hermes"]);
  });

  it("rejects nested values and missing identity", async () => {
    await expect(
      observationToCanonical(base({ attributes: { nested: { a: 1 } } } as never), WORKSPACE)
    ).rejects.toThrow(/attribute_value_not_scalar/);
    await expect(observationToCanonical(base({ tenantId: "" }), WORKSPACE)).rejects.toThrow(
      /tenant_id_required/
    );
    await expect(
      observationToCanonical(base({ resource: { kind: "worker", externalId: " " } }), WORKSPACE)
    ).rejects.toThrow(/resource_external_id_invalid/);
    await expect(
      observationToCanonical(base({ observedAt: "not-a-date" }), WORKSPACE)
    ).rejects.toThrow(/observed_at_invalid/);
  });
});
