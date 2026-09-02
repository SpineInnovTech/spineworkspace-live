import { describe, expect, it } from "vitest";
import { parseEntryHostname } from "./entry-context";

describe("parseEntryHostname", () => {
  it("treats the canonical hosts as non-projection entry points", () => {
    expect(parseEntryHostname("integratewise.ai").kind).toBe("canonical");
    expect(parseEntryHostname("app.integratewise.ai").projectionHint).toBeNull();
  });

  it("resolves a department without granting authority", () => {
    expect(parseEntryHostname("sales.integratewise.ai")).toMatchObject({
      kind: "projection",
      projectionHint: "sales",
      tenantSlugHint: null,
    });
  });

  it("supports tenant-department landing hints", () => {
    expect(parseEntryHostname("acme--sales.integratewise.ai")).toMatchObject({
      kind: "tenant-projection",
      projectionHint: "sales",
      tenantSlugHint: "acme",
    });
  });

  it("rejects foreign and nested hosts", () => {
    expect(parseEntryHostname("sales.example.com").kind).toBe("invalid");
    expect(parseEntryHostname("sales.acme.integratewise.ai").kind).toBe("invalid");
    expect(parseEntryHostname("anything.integratewise.ai").kind).toBe("invalid");
  });
});
