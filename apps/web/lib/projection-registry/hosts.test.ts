import { describe, expect, it } from "vitest";
import {
  getUnknownWorkspaceSubdomain,
  isCorporateHost,
  isProductHost,
  isReservedHost,
  resolveProjectionFromHost,
} from "./hosts";

describe("Single-domain identification (apex is corporate, labels are product)", () => {
  it("correctly identifies corporate hosts under spineworkspace.com", () => {
    expect(isCorporateHost("spineworkspace.com")).toBe(true);
    expect(isCorporateHost("www.spineworkspace.com")).toBe(true);
    expect(isCorporateHost("security.spineworkspace.com")).toBe(true);
    expect(isCorporateHost("developers.spineworkspace.com:443")).toBe(true);
    expect(isCorporateHost("sales.spineworkspace.com")).toBe(false);
  });

  it("correctly identifies product/runtime hosts under spineworkspace.com", () => {
    expect(isProductHost("spineworkspace.com")).toBe(false);
    expect(isProductHost("auth.spineworkspace.com")).toBe(true);
    expect(isProductHost("sales.spineworkspace.com")).toBe(true);
    expect(isProductHost("console.spineworkspace.com")).toBe(true);
    expect(isProductHost("www.spineworkspace.com")).toBe(false);
  });
});

describe("Reserved Hosts across Dual Domains", () => {
  it("identifies corporate and product reserved entrypoints", () => {
    expect(isReservedHost("security")).toBe(true);
    expect(isReservedHost("developers")).toBe(true);
    expect(isReservedHost("status")).toBe(true);
    expect(isReservedHost("activation")).toBe(true);
    expect(isReservedHost("console")).toBe(true);
    expect(isReservedHost("auth")).toBe(true);
    expect(isReservedHost("platform")).toBe(true);
    expect(isReservedHost("mcp")).toBe(true);
    expect(isReservedHost("marketplace")).toBe(true);
    expect(isReservedHost("connector")).toBe(true);
    expect(isReservedHost("admin")).toBe(true);
    expect(isReservedHost("onboarding")).toBe(true);
    expect(isReservedHost("portfolio")).toBe(true);
    // brandstore is a Work projection (IW-owned brand surface), not reserved
    expect(isReservedHost("brandstore")).toBe(false);
  });

  it("does not treat role workbenches as reserved hosts", () => {
    expect(isReservedHost("sales")).toBe(false);
    expect(isReservedHost("founderops")).toBe(false);
    expect(isReservedHost("account-success")).toBe(false);
    expect(isReservedHost("operations")).toBe(false);
  });
});

describe("resolveProjectionFromHost (canonical subdomain = projectionId)", () => {
  it("resolves canonical business subdomains to their same-named projection", () => {
    expect(resolveProjectionFromHost("sales.spineworkspace.com")).toBe("sales");
    expect(resolveProjectionFromHost("founder.spineworkspace.com")).toBe("founder");
    expect(resolveProjectionFromHost("product.spineworkspace.com")).toBe("product");
    expect(resolveProjectionFromHost("ops.spineworkspace.com")).toBe("ops");
    expect(resolveProjectionFromHost("account-success.spineworkspace.com")).toBe("account-success");
    expect(resolveProjectionFromHost("technical-account-success.spineworkspace.com")).toBe(
      "technical-account-success"
    );
    expect(resolveProjectionFromHost("business-intelligence.spineworkspace.com")).toBe(
      "business-intelligence"
    );
    expect(resolveProjectionFromHost("campaigns.spineworkspace.com")).toBe("campaigns");
    expect(resolveProjectionFromHost("knowledge-management.spineworkspace.com")).toBe(
      "knowledge-management"
    );
    expect(resolveProjectionFromHost("book-of-records.spineworkspace.com")).toBe("book-of-records");
    expect(resolveProjectionFromHost("brandstore.spineworkspace.com")).toBe("brandstore");
    expect(resolveProjectionFromHost("marketing.spineworkspace.com")).toBe("marketing");
    expect(resolveProjectionFromHost("finance.spineworkspace.com")).toBe("finance");
    expect(resolveProjectionFromHost("support.spineworkspace.com")).toBe("support");
    expect(resolveProjectionFromHost("revops.spineworkspace.com:443")).toBe("revops");
  });

  it("keeps additional registered projections routable", () => {
    expect(resolveProjectionFromHost("founderops.spineworkspace.com")).toBe("founderops");
    expect(resolveProjectionFromHost("operations.spineworkspace.com")).toBe("operations");
    expect(resolveProjectionFromHost("productengineering.spineworkspace.com")).toBe(
      "productengineering"
    );
    expect(resolveProjectionFromHost("content.spineworkspace.com")).toBe("content");
  });

  it("normalizes legacy shorthand to canonical projections", () => {
    expect(resolveProjectionFromHost("cs.spineworkspace.com")).toBe("account-success");
    expect(resolveProjectionFromHost("businessops.spineworkspace.com")).toBe("operations");
    expect(resolveProjectionFromHost("service.spineworkspace.com")).toBe("support");
    expect(resolveProjectionFromHost("engineering.spineworkspace.com")).toBe("productengineering");
  });

  it("passes through apex, reserved, and local hosts as null", () => {
    expect(resolveProjectionFromHost("spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("www.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("auth.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("activation.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("console.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("security.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("localhost:3000")).toBeNull();
  });

  it("returns null for unknown workspace subdomains", () => {
    expect(resolveProjectionFromHost("unknown.spineworkspace.com")).toBeNull();
  });
});

describe("getUnknownWorkspaceSubdomain", () => {
  it("identifies unregistered workspace subdomains", () => {
    expect(getUnknownWorkspaceSubdomain("unknown.spineworkspace.com")).toBe("unknown");
    expect(getUnknownWorkspaceSubdomain("hacker.spineworkspace.com")).toBe("hacker");
  });

  it("ignores apex, reserved, known, and local hosts", () => {
    expect(getUnknownWorkspaceSubdomain("spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("console.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("activation.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("sales.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("account-success.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("localhost:3000")).toBeNull();
  });
});
