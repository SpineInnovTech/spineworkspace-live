import { describe, it, expect } from "vitest";
import {
  getGovernedBootstrapRoutes,
  DEFAULT_ONBOARDING_TURNS_ALLOWANCE,
  BOOTSTRAP_WORKERS_AI_MODEL,
} from "./bootstrap-routes";
import { resolveConnectedModelRoute } from "./connected-model-routes";
import type {
  ModelRoutingAuthority,
  IntelligenceRequirements,
} from "@spineworkspace/contracts/infrastructure";

describe("Governed Bootstrap Routes", () => {
  const tenantId = "tenant-bootstrap-123";

  it("yields platform_free routes with non-zero quota for new onboarding tenants", () => {
    const routes = getGovernedBootstrapRoutes({ tenantId });
    expect(routes.length).toBeGreaterThan(0);

    const cfRoute = routes.find((r) => r.provider_id === "cloudflare-workers-ai");
    expect(cfRoute).toBeDefined();
    expect(cfRoute?.source_kind).toBe("platform_free");
    expect(cfRoute?.quota_remaining).toBe(DEFAULT_ONBOARDING_TURNS_ALLOWANCE);
    expect(cfRoute?.cost_basis?.inputPerMillion).toBe(0);
    expect(cfRoute?.model_id).toBe(BOOTSTRAP_WORKERS_AI_MODEL);
    expect(cfRoute?.tenant_id).toBe(tenantId);
  });

  it("returns zero routes when onboarding allowance is exhausted", () => {
    const routes = getGovernedBootstrapRoutes({
      tenantId,
      currentUsageCount: 50,
      maxAllowance: 50,
    });
    expect(routes.length).toBe(0);
  });

  it("resolves to resolved_platform_free during standard onboarding", () => {
    const routes = getGovernedBootstrapRoutes({ tenantId });
    const authority: ModelRoutingAuthority = {
      tenantId,
      principalId: "user-new",
      purpose: "onboarding-chat",
    };
    const req: IntelligenceRequirements = {
      intent: "chat",
    };

    const resolution = resolveConnectedModelRoute(authority, req, routes);
    expect(resolution.state).toBe("resolved_platform_free");
    if (resolution.state === "resolved_platform_free") {
      expect(resolution.route.source_kind).toBe("platform_free");
      expect(resolution.allowanceRemaining).toBe(DEFAULT_ONBOARDING_TURNS_ALLOWANCE);
    }
  });

  it("triggers authorization_denied when enterprise restricted data policy applies to platform_free routes", () => {
    const routes = getGovernedBootstrapRoutes({ tenantId });
    const authority: ModelRoutingAuthority = {
      tenantId,
      principalId: "user-new",
      purpose: "finance-review",
    };
    const req: IntelligenceRequirements = {
      intent: "chat",
      dataClassification: "restricted", // enterprise policy prohibits shared platform_free tier
    };

    const resolution = resolveConnectedModelRoute(authority, req, routes);
    expect(resolution.state).toBe("authorization_denied");
    if (resolution.state === "authorization_denied") {
      expect(resolution.reason).toContain("Personal or restricted data cannot be dispatched");
    }
  });
});
