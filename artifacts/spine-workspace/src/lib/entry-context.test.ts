import { isProjectionEntryHostname } from "@spineworkspace/workbench-config";
import { describe, expect, it, vi } from "vitest";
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
      projectionHint: "service",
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

  it("rejects foreign and nested hosts on production runtimes", () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    try {
      expect(parseEntryHostname("sales.example.com").kind).toBe("invalid");
      expect(parseEntryHostname("sales.acme.spineworkspace.com").kind).toBe("invalid");
      expect(parseEntryHostname("anything.spineworkspace.com").kind).toBe("invalid");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("takes the preview lane for unknown hosts in non-production Vercel runtimes", () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
    vi.stubEnv("VERCEL_ENV", "preview");
    try {
      expect(parseEntryHostname("sandbox-internal-host")).toMatchObject({
        kind: "preview",
        lane: "prod",
      });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("keeps unknown hosts failing closed on Vercel production runtimes", () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    try {
      expect(parseEntryHostname("sales.example.com").kind).toBe("invalid");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("parses the test lane (<label>.test.spineworkspace.com) as the only deep host", () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    try {
      expect(parseEntryHostname("account-success.test.spineworkspace.com")).toMatchObject({
      kind: "projection",
      projectionHint: "account-success",
      lane: "test",
    });
    expect(parseEntryHostname("businessops.test.spineworkspace.com")).toMatchObject({
      kind: "projection",
      projectionHint: "operations",
      lane: "test",
    });
    expect(parseEntryHostname("onboarding.test.spineworkspace.com")).toMatchObject({
      kind: "canonical",
      projectionHint: null,
      lane: "test",
    });
    expect(parseEntryHostname("sales.spineworkspace.com").lane).toBe("prod");
    expect(parseEntryHostname("test.spineworkspace.com").kind).toBe("invalid");
    expect(parseEntryHostname("sales.acme.test.spineworkspace.com").kind).toBe("invalid");
    expect(parseEntryHostname("anything.test.spineworkspace.com").kind).toBe("invalid");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("keeps test-lane hosts out of the projection CORS grammar unless opted in", () => {
    expect(isProjectionEntryHostname("sales.test.spineworkspace.com")).toBe(false);
    expect(
      isProjectionEntryHostname("sales.test.spineworkspace.com", { allowTestLane: true })
    ).toBe(true);
    expect(isProjectionEntryHostname("sales.spineworkspace.com")).toBe(true);
  });
});
