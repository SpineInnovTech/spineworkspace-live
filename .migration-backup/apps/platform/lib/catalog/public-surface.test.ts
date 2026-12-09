import { describe, expect, it } from "vitest";

import { catalogViolations, publicCatalogEntry, PUBLIC_CATALOG_KEYS } from "./public-surface";

const clean = {
  id: "anthropic",
  name: "Claude",
  category: "ai-model",
  authType: "oauth",
  capabilities: ["chat"],
};

describe("public catalogue surface", () => {
  it("accepts published metadata", () => {
    expect(catalogViolations({ connectors: [clean] })).toEqual([]);
  });

  it("flags connection state, tenant fields and secret-shaped keys", () => {
    const dirty = {
      connectors: [
        { ...clean, connectedAt: null, status: "available", connectionScope: "personal" },
      ],
    };
    expect(catalogViolations(dirty)).toEqual(["connectedAt", "connectionScope", "status"]);
  });

  it("flags a bare array too", () => {
    expect(catalogViolations([{ ...clean, tenantId: "t1" }])).toEqual(["tenantId"]);
  });

  it("projects an entry onto the allowlist and drops the rest", () => {
    const projected = publicCatalogEntry({
      ...clean,
      connectedAt: "2026-01-01",
      status: "available",
    });
    expect(Object.keys(projected).sort()).toEqual(
      [...PUBLIC_CATALOG_KEYS.filter((k) => k in clean)].sort()
    );
    expect(projected).not.toHaveProperty("connectedAt");
    expect(projected).not.toHaveProperty("status");
  });
});
