import { describe, expect, it } from "vitest";

import { workspaceLoginHref } from "./runtime-url-bindings";

describe("workspaceLoginHref", () => {
  it("uses the canonical workspace login and platform destination", () => {
    const url = new URL(workspaceLoginHref());

    expect(url.origin).toBe("https://app.spineworkspace.com");
    expect(url.pathname).toBe("/login");
    expect(url.searchParams.get("next")).toBe("/platform");
  });

  it("preserves a relative platform destination", () => {
    const url = new URL(workspaceLoginHref("/platform/api-keys?status=active"));

    expect(url.searchParams.get("next")).toBe("/platform/api-keys?status=active");
  });

  it("falls back to platform for an external or protocol-relative destination", () => {
    for (const destination of ["https://evil.example", "//evil.example", "workspace"]) {
      const url = new URL(workspaceLoginHref(destination));
      expect(url.searchParams.get("next")).toBe("/platform");
    }
  });
});
