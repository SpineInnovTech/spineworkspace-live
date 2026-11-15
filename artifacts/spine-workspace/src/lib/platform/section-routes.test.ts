import { describe, expect, it } from "vitest";
import { PLATFORM_SECTIONS, resolvePlatformSection } from "./section-routes";

describe("resolvePlatformSection", () => {
  it("resolves legacy and canonical aliases to doctrine ids", () => {
    expect(resolvePlatformSection("connectors")).toBe("integration-manager");
    expect(resolvePlatformSection("integrations")).toBe("integration-manager");
    expect(resolvePlatformSection("marketplace")).toBe("connector-marketplace");
    expect(resolvePlatformSection("connector-marketplace")).toBe(
      "connector-marketplace"
    );
    expect(resolvePlatformSection("ecosystem")).toBe("connector-marketplace");
    // Platform Health moved under Observability (product topology).
    expect(resolvePlatformSection("platform-health")).toBe("observability");
    expect(resolvePlatformSection("health")).toBe("observability");
    // Legacy slug keeps resolving after the rename.
    expect(resolvePlatformSection("connected-ecosystem")).toBe(
      "connector-marketplace"
    );
    expect(resolvePlatformSection("activation")).toBe("activation-hub");
    expect(resolvePlatformSection("capabilities")).toBe("capability-manager");
    expect(resolvePlatformSection("mcp")).toBe("mcp-pool");
    expect(resolvePlatformSection("models")).toBe("ai-models");
    expect(resolvePlatformSection("agents")).toBe("ai-models");
    expect(resolvePlatformSection("runtime")).toBe("runtime");
    expect(resolvePlatformSection("memory")).toBe("memory-continuity");
    expect(resolvePlatformSection("knowledge")).toBe("knowledge");
    expect(resolvePlatformSection("pipelines")).toBe("pipelines");
    expect(resolvePlatformSection("governance")).toBe("governance");
    expect(resolvePlatformSection("observability")).toBe("observability");
  });

  it("uses connector-marketplace as canonical (product topology 2026-10-06)", () => {
    expect(PLATFORM_SECTIONS).toContain("connector-marketplace");
    expect(PLATFORM_SECTIONS).toContain("runtime");
    expect(PLATFORM_SECTIONS).not.toContain("connected-ecosystem");
  });

  it("accepts already-canonical section ids", () => {
    expect(resolvePlatformSection("activation-hub")).toBe("activation-hub");
  });

  it("defaults unknown/empty to integration-manager", () => {
    expect(resolvePlatformSection(undefined)).toBe("integration-manager");
    expect(resolvePlatformSection("")).toBe("integration-manager");
  });
});
