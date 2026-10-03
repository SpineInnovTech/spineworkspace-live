import { describe, expect, it } from "vitest";
import { resolvePlatformSection } from "./section-routes";

describe("resolvePlatformSection", () => {
  it("maps every sidebar and catalog alias onto one module", () => {
    expect(resolvePlatformSection("connectors")).toBe("integration-manager");
    expect(resolvePlatformSection("integrations")).toBe("integration-manager");
    expect(resolvePlatformSection("marketplace")).toBe("connector-marketplace");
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

  it("accepts the canonical section id unchanged", () => {
    expect(resolvePlatformSection("activation-hub")).toBe("activation-hub");
  });

  it("falls back when the slug is empty", () => {
    expect(resolvePlatformSection(undefined)).toBe("integration-manager");
    expect(resolvePlatformSection("")).toBe("integration-manager");
  });
});
