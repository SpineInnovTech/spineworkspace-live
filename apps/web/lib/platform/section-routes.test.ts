import { describe, expect, it } from "vitest";
import { PLATFORM_SECTIONS, resolvePlatformSection } from "./section-routes";

describe("resolvePlatformSection", () => {
  it("resolves legacy and canonical aliases to doctrine ids", () => {
    expect(resolvePlatformSection("connectors")).toBe("integration-manager");
    expect(resolvePlatformSection("integrations")).toBe("integration-manager");
    expect(resolvePlatformSection("marketplace")).toBe("connected-ecosystem");
    expect(resolvePlatformSection("connector-marketplace")).toBe(
      "connected-ecosystem"
    );
    expect(resolvePlatformSection("ecosystem")).toBe("connected-ecosystem");
    expect(resolvePlatformSection("connected-ecosystem")).toBe(
      "connected-ecosystem"
    );
    expect(resolvePlatformSection("activation")).toBe("activation-hub");
    expect(resolvePlatformSection("capabilities")).toBe("capability-manager");
    expect(resolvePlatformSection("mcp")).toBe("mcp-pool");
    expect(resolvePlatformSection("models")).toBe("ai-models");
    expect(resolvePlatformSection("memory")).toBe("memory-continuity");
    expect(resolvePlatformSection("knowledge")).toBe("knowledge");
    expect(resolvePlatformSection("pipelines")).toBe("pipelines");
    expect(resolvePlatformSection("governance")).toBe("governance");
    expect(resolvePlatformSection("observability")).toBe("observability");
  });

  it("keeps connected-ecosystem — never connector-marketplace — as canonical", () => {
    expect(PLATFORM_SECTIONS).toContain("connected-ecosystem");
    expect(PLATFORM_SECTIONS).not.toContain("connector-marketplace");
  });

  it("accepts already-canonical section ids", () => {
    expect(resolvePlatformSection("activation-hub")).toBe("activation-hub");
  });

  it("defaults unknown/empty to integration-manager", () => {
    expect(resolvePlatformSection(undefined)).toBe("integration-manager");
    expect(resolvePlatformSection("")).toBe("integration-manager");
  });
});
