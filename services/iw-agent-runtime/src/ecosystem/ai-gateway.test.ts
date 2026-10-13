import { describe, expect, it } from "vitest";
import { FREE_INTELLIGENCE_MODEL, resolveIntelligenceModel } from "./ai-gateway";

describe("agent intelligence route", () => {
  it("uses the OpenRouter free router for semantic agent profiles", () => {
    expect(FREE_INTELLIGENCE_MODEL).toBe("openrouter/free");
    expect(resolveIntelligenceModel()).toBe("openrouter/free");
    for (const profile of ["iw-fast", "iw-think", "iw-deep", "iw-triage-free", "fast", "strong"]) {
      expect(resolveIntelligenceModel(profile)).toBe("openrouter/free");
    }
  });
  it("retains adapter portability instead of restricting models to one provider", () => {
    expect(resolveIntelligenceModel("@cf/provider/model")).toBe("@cf/provider/model");
    expect(resolveIntelligenceModel("alternative/model")).toBe("alternative/model");
  });
});
