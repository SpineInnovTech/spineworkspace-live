import { describe, expect, it } from "vitest";

import {
  activationBlockers,
  canonicalJson,
  diffPayloads,
  hashPayload,
  isValid,
  newEntries,
  validatePayload,
} from "./config-rules";
import type { ConfigVersion } from "./types";

function version(overrides: Partial<ConfigVersion> = {}): ConfigVersion {
  const payload = overrides.payload ?? { workspace: { name: "Alpha" } };
  return {
    id: "cfg-1",
    tenantId: "tenant-a",
    workspaceId: "tenant-wide",
    version: 1,
    status: "draft",
    payload,
    payloadHash: hashPayload(payload),
    validation: null,
    observation: null,
    createdBy: "user-1",
    createdAt: "2026-11-05T00:00:00.000Z",
    validatedAt: null,
    activatedAt: null,
    supersededAt: null,
    rollbackOf: null,
    ...overrides,
  };
}

describe("configuration validation", () => {
  it("rejects a non-object document", () => {
    const issues = validatePayload("not an object");
    expect(isValid(issues)).toBe(false);
    expect(issues[0]?.path).toBe("$");
  });

  it("requires a workspace name", () => {
    expect(isValid(validatePayload({ workspace: { name: "" } }))).toBe(false);
    expect(isValid(validatePayload({ workspace: { name: "Alpha" } }))).toBe(true);
  });

  it("treats an unknown section as a warning, not an error", () => {
    const issues = validatePayload({ workspace: { name: "Alpha" }, mystery: true });
    expect(isValid(issues)).toBe(true);
    expect(issues.some((issue) => issue.severity === "warning")).toBe(true);
  });

  it("rejects non-string capability entries", () => {
    expect(isValid(validatePayload({ workspace: { name: "A" }, capabilities: [1] }))).toBe(false);
  });
});

describe("payload hashing", () => {
  it("is stable across key order", () => {
    const a = { workspace: { name: "Alpha" }, capabilities: ["crm.read"] };
    const b = { capabilities: ["crm.read"], workspace: { name: "Alpha" } };
    expect(canonicalJson(a)).toBe(canonicalJson(b));
    expect(hashPayload(a)).toBe(hashPayload(b));
  });

  it("changes when a value changes", () => {
    expect(hashPayload({ workspace: { name: "Alpha" } })).not.toBe(
      hashPayload({ workspace: { name: "Beta" } })
    );
  });
});

describe("impact preview", () => {
  it("reports only the sections that changed", () => {
    const changes = diffPayloads(
      { workspace: { name: "Alpha" }, capabilities: ["crm.read"] },
      { workspace: { name: "Alpha" }, capabilities: ["crm.read", "crm.write"] }
    );
    expect(changes.map((change) => change.path)).toEqual(["capabilities"]);
  });

  it("reports newly added list entries only", () => {
    expect(newEntries(["a"], ["a", "b"])).toEqual(["b"]);
    expect(newEntries(undefined, ["b"])).toEqual(["b"]);
  });
});

describe("activation invariants", () => {
  it("blocks configuration fields that have no workspace metadata runtime consumer", () => {
    for (const payload of [
      { workspace: { name: "Alpha" }, connections: [] },
      { workspace: { name: "Alpha", description: "Unsupported field" } },
      { workspace: { name: "x".repeat(201) } },
    ]) {
      expect(activationBlockers(version({ payload, status: "validated" })).join(" ")).toContain(
        "Only workspace.name"
      );
    }
  });

  it("blocks a draft from being activated", () => {
    const blockers = activationBlockers(version({ status: "draft" }));
    expect(blockers).toContain("Version has not been validated.");
  });

  it("blocks a rejected version", () => {
    expect(activationBlockers(version({ status: "rejected" }))).toContain(
      "Version failed validation."
    );
  });

  it("blocks a validated version whose payload no longer matches its hash", () => {
    const tampered = version({ status: "validated" });
    tampered.payload = { workspace: { name: "Changed after validation" } };
    expect(activationBlockers(tampered)).toContain(
      "Payload changed after validation; re-validate before activating."
    );
  });

  it("allows a validated version whose hash still matches", () => {
    expect(activationBlockers(version({ status: "validated" }))).toEqual([]);
  });

  it("blocks a version that is already active", () => {
    expect(activationBlockers(version({ status: "active" }))).toContain(
      "Version is already active."
    );
  });
});
