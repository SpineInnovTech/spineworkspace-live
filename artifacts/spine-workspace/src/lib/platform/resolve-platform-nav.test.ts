import { describe, expect, it } from "vitest";
import { resolvePlatformSurface } from "./resolve-platform-nav";
import { getControlPlaneUrl } from "./control-plane-origin";

describe("resolvePlatformSurface", () => {
  it("marks planned surfaces inactive", () => {
    const resolved = resolvePlatformSurface({
      mode: "planned",
      reason: "Not wired",
    });
    expect(resolved.planned).toBe(true);
    expect(resolved.href).toBe("#");
    expect(resolved.plannedReason).toBe("Not wired");
  });

  it("opens control_plane in a new tab when origin is configured", () => {
    const prev = process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "https://platform.example.com";
    const resolved = resolvePlatformSurface({
      mode: "control_plane",
      controlPlanePath: "/governance",
    });
    expect(resolved.external).toBe(true);
    expect(resolved.planned).toBe(false);
    expect(resolved.href).toBe("https://platform.example.com/governance");
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = prev;
  });

  it("falls back to planned when control plane origin is missing", () => {
    const prevOrigin = process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
    const prevUrl = process.env.NEXT_PUBLIC_PLATFORM_URL;
    delete process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
    delete process.env.NEXT_PUBLIC_PLATFORM_URL;
    const resolved = resolvePlatformSurface({
      mode: "control_plane",
      controlPlanePath: "/agents",
    });
    expect(resolved.planned).toBe(true);
    expect(resolved.inactiveBadge).toBe("Planned");
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = prevOrigin;
    process.env.NEXT_PUBLIC_PLATFORM_URL = prevUrl;
  });

  it("keeps embedded surfaces on same-origin href", () => {
    const resolved = resolvePlatformSurface({
      mode: "embedded",
      href: "/platform/mcp-pool",
      readinessKey: "workbench-mcp-pool",
    });
    expect(resolved).toEqual({
      href: "/platform/mcp-pool",
      external: false,
      planned: false,
    });
  });

  it("rejects an invalid console origin before putting it in a link", () => {
    const previous = process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "javascript:alert(1)";
    expect(getControlPlaneUrl("/integrate")).toBeNull();
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = previous;
  });
});
