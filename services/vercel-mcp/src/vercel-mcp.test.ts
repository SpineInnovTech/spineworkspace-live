import { describe, it, expect } from "vitest";

describe("@spineworkspace/vercel-mcp", () => {
  it("has vercel client module", async () => {
    const mod = await import("./vercel-client");
    expect(mod).toBeDefined();
  });

  it("exposes service entry types", async () => {
    const types = await import("./types");
    expect(types).toBeDefined();
  });
});
