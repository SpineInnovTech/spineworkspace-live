import { describe, expect, it } from "vitest";

import {
  isAgentPermittedForWorkSurface,
  resolveDomainWorkAgentBinding,
} from "./domain-work-agent-binding";

describe("domain-work-agent-binding", () => {
  it("binds bizops Work to operations twin and spine-twin", () => {
    const binding = resolveDomainWorkAgentBinding("bizops", "bizops-today");
    expect(binding.primaryTwinCatalogId).toBe("operations-twin");
    expect(binding.permittedCatalogIds).toContain("spine-twin");
    expect(isAgentPermittedForWorkSurface("bizops", "bizops-today", "operations-twin")).toBe(true);
  });

  it("binds account-success to account-success twin", () => {
    const binding = resolveDomainWorkAgentBinding("account-success", "cs-today");
    expect(binding.primaryTwinCatalogId).toBe("account-success-twin");
  });
});
