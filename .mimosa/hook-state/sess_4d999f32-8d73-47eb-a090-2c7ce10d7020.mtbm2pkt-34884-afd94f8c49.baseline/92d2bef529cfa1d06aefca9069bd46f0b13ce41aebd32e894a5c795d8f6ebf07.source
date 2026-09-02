import { describe, expect, it } from "vitest";
import {
  getUnknownWorkspaceSubdomain,
  isCorporateHost,
  isProductHost,
  isReservedHost,
  resolveProjectionFromHost,
} from "./hosts";

describe("Dual-Domain identification", () => {
  it("correctly identifies corporate hosts under integratewise.ai", () => {
    expect(isCorporateHost("integratewise.ai")).toBe(true);
    expect(isCorporateHost("www.integratewise.ai")).toBe(true);
    expect(isCorporateHost("security.integratewise.ai")).toBe(true);
    expect(isCorporateHost("developers.integratewise.ai:443")).toBe(true);
    expect(isCorporateHost("spineworkspace.com")).toBe(false);
  });

  it("correctly identifies product/runtime hosts under spineworkspace.com", () => {
    expect(isProductHost("spineworkspace.com")).toBe(true);
    expect(isProductHost("auth.spineworkspace.com")).toBe(true);
    expect(isProductHost("sales.spineworkspace.com")).toBe(true);
    expect(isProductHost("console.spineworkspace.com")).toBe(true);
    expect(isProductHost("integratewise.ai")).toBe(false);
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
    expect(isReservedHost("mcp")).toBe(true);
    expect(isReservedHost("marketplace")).toBe(true);
  });

  it("does not treat role workbenches as reserved hosts", () => {
    expect(isReservedHost("sales")).toBe(false);
    expect(isReservedHost("founderops")).toBe(false);
    expect(isReservedHost("account-success")).toBe(false);
    expect(isReservedHost("operations")).toBe(false);
  });
});

describe("resolveProjectionFromHost (Role Workbench Normalization)", () => {
  it("returns canonical projection for canonical role subdomains", () => {
    expect(resolveProjectionFromHost("sales.spineworkspace.com")).toBe("sales");
    expect(resolveProjectionFromHost("founderops.spineworkspace.com")).toBe("founderops");
    expect(resolveProjectionFromHost("account-success.spineworkspace.com")).toBe("account-success");
    expect(resolveProjectionFromHost("operations.spineworkspace.com")).toBe("operations");
    expect(resolveProjectionFromHost("productengineering.spineworkspace.com")).toBe(
      "productengineering"
    );
    expect(resolveProjectionFromHost("support.spineworkspace.com")).toBe("support");
    expect(resolveProjectionFromHost("revops.spineworkspace.com:443")).toBe("revops");
  });

  it("normalizes legacy shorthand to canonical projections", () => {
    expect(resolveProjectionFromHost("founder.spineworkspace.com")).toBe("founderops");
    expect(resolveProjectionFromHost("cs.spineworkspace.com")).toBe("account-success");
    expect(resolveProjectionFromHost("businessops.spineworkspace.com")).toBe("operations");
    expect(resolveProjectionFromHost("ops.spineworkspace.com")).toBe("operations");
    expect(resolveProjectionFromHost("service.spineworkspace.com")).toBe("support");
    expect(resolveProjectionFromHost("product.spineworkspace.com")).toBe("productengineering");
    expect(resolveProjectionFromHost("engineering.spineworkspace.com")).toBe("productengineering");
  });

  it("passes through apex, reserved, and local hosts as null", () => {
    expect(resolveProjectionFromHost("spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("www.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("auth.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("activation.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("console.spineworkspace.com")).toBeNull();
    expect(resolveProjectionFromHost("security.integratewise.ai")).toBeNull();
    expect(resolveProjectionFromHost("localhost:3000")).toBeNull();
  });

  it("returns null for unknown workspace subdomains", () => {
    expect(resolveProjectionFromHost("unknown.spineworkspace.com")).toBeNull();
  });
});

describe("getUnknownWorkspaceSubdomain", () => {
  it("identifies unregistered workspace subdomains", () => {
    expect(getUnknownWorkspaceSubdomain("unknown.spineworkspace.com")).toBe("unknown");
    expect(getUnknownWorkspaceSubdomain("hacker.integratewise.ai")).toBe("hacker");
  });

  it("ignores apex, reserved, known, and local hosts", () => {
    expect(getUnknownWorkspaceSubdomain("spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("integratewise.ai")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("console.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("activation.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("sales.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("account-success.spineworkspace.com")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("localhost:3000")).toBeNull();
  });
});
