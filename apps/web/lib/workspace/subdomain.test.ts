import { describe, expect, it } from "vitest";
import {
  resolveSubdomainFromHost,
  hasProjectionHint,
  PROJECTION_HINT_HEADER,
  TENANT_SLUG_HINT_HEADER,
} from "./subdomain";

describe("resolveSubdomainFromHost", () => {
  it("resolves a projection subdomain without granting authority", () => {
    const result = resolveSubdomainFromHost("sales.spineworkspace.com");
    expect(result.kind).toBe("projection");
    expect(result.projectionHint).toBe("sales");
    expect(result.tenantSlugHint).toBeNull();
  });

  it("resolves account-success subdomain", () => {
    const result = resolveSubdomainFromHost("account-success.spineworkspace.com");
    expect(result.kind).toBe("projection");
    expect(result.projectionHint).toBe("account-success");
  });

  it("resolves a tenant-projection host with both hints", () => {
    const result = resolveSubdomainFromHost("acme--sales.spineworkspace.com");
    expect(result.kind).toBe("tenant-projection");
    expect(result.projectionHint).toBe("sales");
    expect(result.tenantSlugHint).toBe("acme");
  });

  it("treats canonical root as non-projection", () => {
    const result = resolveSubdomainFromHost("spineworkspace.com");
    expect(result.kind).toBe("canonical");
    expect(result.projectionHint).toBeNull();
  });

  it("treats reserved labels as canonical", () => {
    const result = resolveSubdomainFromHost("app.spineworkspace.com");
    expect(result.kind).toBe("canonical");
    expect(result.projectionHint).toBeNull();
  });

  it("treats localhost as preview", () => {
    const result = resolveSubdomainFromHost("localhost:3000");
    expect(result.kind).toBe("preview");
    expect(result.projectionHint).toBeNull();
  });

  it("treats vercel.app as preview", () => {
    const result = resolveSubdomainFromHost("example.vercel.app");
    expect(result.kind).toBe("preview");
    expect(result.projectionHint).toBeNull();
  });

  it("rejects foreign roots", () => {
    const result = resolveSubdomainFromHost("sales.example.com");
    expect(result.kind).toBe("invalid");
    expect(result.projectionHint).toBeNull();
  });

  it("rejects nested subdomains", () => {
    const result = resolveSubdomainFromHost("sales.acme.spineworkspace.com");
    expect(result.kind).toBe("invalid");
    expect(result.projectionHint).toBeNull();
  });

  it("resolves legacy spineworkspace.com domain", () => {
    const result = resolveSubdomainFromHost("sales.spineworkspace.com");
    expect(result.kind).toBe("projection");
    expect(result.projectionHint).toBe("sales");
  });
});

describe("hasProjectionHint", () => {
  it("returns true for projection hosts", () => {
    expect(hasProjectionHint(resolveSubdomainFromHost("sales.spineworkspace.com"))).toBe(true);
  });

  it("returns true for tenant-projection hosts", () => {
    expect(hasProjectionHint(resolveSubdomainFromHost("acme--sales.spineworkspace.com"))).toBe(true);
  });

  it("returns false for canonical hosts", () => {
    expect(hasProjectionHint(resolveSubdomainFromHost("spineworkspace.com"))).toBe(false);
  });

  it("returns false for preview hosts", () => {
    expect(hasProjectionHint(resolveSubdomainFromHost("localhost:3000"))).toBe(false);
  });
});

describe("header constants", () => {
  it("exports the projection hint header name", () => {
    expect(PROJECTION_HINT_HEADER).toBe("x-iw-projection-hint");
  });

  it("exports the tenant slug hint header name", () => {
    expect(TENANT_SLUG_HINT_HEADER).toBe("x-iw-tenant-slug-hint");
  });
});
