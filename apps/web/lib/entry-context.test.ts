import { describe, expect, it } from "vitest";
import { parseEntryHostname } from "./entry-context";

describe("parseEntryHostname", () => {
  it("treats the canonical hosts as non-projection entry points", () => {
    expect(parseEntryHostname("spineworkspace.com").kind).toBe("canonical");
    expect(parseEntryHostname("app.spineworkspace.com").projectionHint).toBeNull();
  });

  it("resolves a department without granting authority", () => {
    expect(parseEntryHostname("sales.spineworkspace.com")).toMatchObject({
      kind: "projection",
      projectionHint: "sales",
      tenantSlugHint: null,
    });
  });

  it("normalizes work-alias hosts to canonical projectionHint", () => {
    expect(parseEntryHostname("service.spineworkspace.com")).toMatchObject({
      kind: "projection",
      projectionHint: "support",
      tenantSlugHint: null,
    });
    expect(parseEntryHostname("businessops.spineworkspace.com")).toMatchObject({
      kind: "projection",
      projectionHint: "operations",
    });
  });

  it("supports tenant-department landing hints", () => {
    expect(parseEntryHostname("acme--sales.spineworkspace.com")).toMatchObject({
      kind: "tenant-projection",
      projectionHint: "sales",
      tenantSlugHint: "acme",
    });
  });

  it("rejects foreign and nested hosts", () => {
    expect(parseEntryHostname("sales.example.com").kind).toBe("invalid");
    expect(parseEntryHostname("sales.acme.spineworkspace.com").kind).toBe("invalid");
    expect(parseEntryHostname("anything.spineworkspace.com").kind).toBe("invalid");
  });
});
