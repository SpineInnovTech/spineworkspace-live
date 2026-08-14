import { describe, expect, it } from "vitest";
import { getUnknownWorkspaceSubdomain, resolveProjectionFromHost } from "./hosts";

describe("resolveProjectionFromHost", () => {
  it("returns a projection for known workspace subdomains", () => {
    expect(resolveProjectionFromHost("sales.integratewise.ai")).toBe("sales");
    expect(resolveProjectionFromHost("marketing.integratewise.ai:443")).toBe("marketing");
  });

  it("passes through apex, reserved, and local hosts", () => {
    expect(resolveProjectionFromHost("integratewise.ai")).toBeNull();
    expect(resolveProjectionFromHost("app.integratewise.ai")).toBeNull();
    expect(resolveProjectionFromHost("localhost:3000")).toBeNull();
  });

  it("returns null for unknown workspace subdomains", () => {
    expect(resolveProjectionFromHost("missing.integratewise.ai")).toBeNull();
  });
});

describe("getUnknownWorkspaceSubdomain", () => {
  it("identifies unknown workspace subdomains", () => {
    expect(getUnknownWorkspaceSubdomain("missing.integratewise.ai")).toBe("missing");
  });

  it("ignores apex, reserved, known, and local hosts", () => {
    expect(getUnknownWorkspaceSubdomain("integratewise.ai")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("app.integratewise.ai")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("sales.integratewise.ai")).toBeNull();
    expect(getUnknownWorkspaceSubdomain("localhost:3000")).toBeNull();
  });
});
