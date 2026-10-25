/**
 * Milestone 1 Adversarial Stress Test: Native View Resolver & Export Lineage
 *
 * Mandatory Declaration: "I have read the Spine InnovTech constitutional documents"
 * Canonical Identity: Parent = Spine InnovTech Private Limited; Product = SpineWorkspace (spineworkspace.com).
 *
 * Probes getRuntimeDomainView, export lineages, lossy fallbacks, negative cases,
 * prototype pollution, and alias resolution.
 */

import { describe, expect, it, vi } from "vitest";

// Mock next/dynamic to return distinct identifiable wrapper components per call
vi.mock("next/dynamic", () => ({
  default: (loader: any) => {
    const Component = () => null;
    Component.__isDynamicMock = true;
    Component.__loader = loader;
    return Component;
  },
}));

import {
  getRuntimeDomainView,
  runtimeDomainViewMap,
} from "./domain-view-runtime-registry";
import {
  hasRuntimeDomainView,
  PROJECTION_TO_DOMAIN,
  DOMAIN_ID_ALIASES,
  VIEW_ALIASES,
} from "./domain-view-runtime-index";
import { SSOT_DOMAIN_VIEW_LOADERS } from "@/components/domain-views/domain-view-ssot-loaders.generated";

describe("Milestone 1 Adversarial Stress Suite: Native View Resolver & Export Lineage", () => {
  describe("1. Probe Account Success Critical Views Against Lossy Fallbacks", () => {
    it("resolves 'renewals' to exact direct RenewalsView and NEVER to SuccessPlansView", () => {
      const resolved = getRuntimeDomainView("account-success", "renewals");
      const directTarget = runtimeDomainViewMap["account-success"]?.["renewals"];
      const lossyFallback =
        runtimeDomainViewMap["account-success"]?.["success-plans"] ??
        SSOT_DOMAIN_VIEW_LOADERS["account-success"]?.["success-plans"];

      expect(resolved).toBeDefined();
      expect(resolved).toBe(directTarget);
      expect(lossyFallback).toBeDefined();
      expect(resolved).not.toBe(lossyFallback);
    });

    it("resolves 'risk-matrix' to exact direct RiskMatrixView and NEVER to RiskRegisterView", () => {
      const resolved = getRuntimeDomainView("account-success", "risk-matrix");
      const directTarget = runtimeDomainViewMap["account-success"]?.["risk-matrix"];
      const lossyFallback =
        runtimeDomainViewMap["account-success"]?.["risk-register"] ??
        SSOT_DOMAIN_VIEW_LOADERS["account-success"]?.["risk-register"];

      expect(resolved).toBeDefined();
      expect(resolved).toBe(directTarget);
      expect(lossyFallback).toBeDefined();
      expect(resolved).not.toBe(lossyFallback);
    });

    it("resolves 'at-risk' to exact direct CSAtRiskView and NEVER to AccountHealthView", () => {
      const resolved = getRuntimeDomainView("account-success", "at-risk");
      const directTarget = runtimeDomainViewMap["account-success"]?.["at-risk"];
      const lossyFallback =
        runtimeDomainViewMap["account-success"]?.["account-health"] ??
        SSOT_DOMAIN_VIEW_LOADERS["account-success"]?.["account-health"];

      expect(resolved).toBeDefined();
      expect(resolved).toBe(directTarget);
      expect(lossyFallback).toBeDefined();
      expect(resolved).not.toBe(lossyFallback);
    });
  });

  describe("2. Probe Product Engineering Critical Views Against Lossy Fallbacks", () => {
    it("resolves 'incidents' to exact ProductEngineeringIncidentQueueView and NEVER to ProductBugsView", () => {
      const resolved = getRuntimeDomainView("product-engineering", "incidents");
      const directTarget = runtimeDomainViewMap["product-engineering"]?.["incidents"];
      const lossyFallback = runtimeDomainViewMap["product-engineering"]?.["bugs"];

      expect(resolved).toBeDefined();
      expect(resolved).toBe(directTarget);
      expect(lossyFallback).toBeDefined();
      expect(resolved).not.toBe(lossyFallback);
    });

    it("resolves 'incident-queue' to exact ProductEngineeringIncidentQueueView and NEVER to ProductBugsView", () => {
      const resolved = getRuntimeDomainView("product-engineering", "incident-queue");
      const directTarget = runtimeDomainViewMap["product-engineering"]?.["incident-queue"];
      const lossyFallback = runtimeDomainViewMap["product-engineering"]?.["bugs"];

      expect(resolved).toBeDefined();
      expect(resolved).toBe(directTarget);
      expect(lossyFallback).toBeDefined();
      expect(resolved).not.toBe(lossyFallback);
    });

    it("resolves 'deployments' to exact ProductEngineeringDeploymentsView and NEVER to releases", () => {
      const resolved = getRuntimeDomainView("product-engineering", "deployments");
      const directTarget = runtimeDomainViewMap["product-engineering"]?.["deployments"];
      const lossyFallback =
        runtimeDomainViewMap["product-engineering"]?.["releases"] ??
        SSOT_DOMAIN_VIEW_LOADERS["product-engineering"]?.["releases"];

      expect(resolved).toBeDefined();
      expect(resolved).toBe(directTarget);
      expect(lossyFallback).toBeDefined();
      expect(resolved).not.toBe(lossyFallback);
    });

    it("resolves 'code-reviews' to exact ProductEngineeringCodeReviewsView and NEVER to architecture", () => {
      const resolved = getRuntimeDomainView("product-engineering", "code-reviews");
      const directTarget = runtimeDomainViewMap["product-engineering"]?.["code-reviews"];
      const lossyFallback =
        runtimeDomainViewMap["product-engineering"]?.["architecture"] ??
        SSOT_DOMAIN_VIEW_LOADERS["product-engineering"]?.["architecture"];

      expect(resolved).toBeDefined();
      expect(resolved).toBe(directTarget);
      expect(lossyFallback).toBeDefined();
      expect(resolved).not.toBe(lossyFallback);
    });
  });

  describe("3. Probe Projection and Alias Transitivity", () => {
    it("resolves projection 'cs' to exact Account Success views", () => {
      expect(getRuntimeDomainView("cs", "renewals")).toBe(
        runtimeDomainViewMap["account-success"]?.["renewals"]
      );
      expect(getRuntimeDomainView("cs", "risk-matrix")).toBe(
        runtimeDomainViewMap["account-success"]?.["risk-matrix"]
      );
      expect(getRuntimeDomainView("cs", "at-risk")).toBe(
        runtimeDomainViewMap["account-success"]?.["at-risk"]
      );
    });

    it("resolves projection 'product' to exact Product Engineering views", () => {
      expect(getRuntimeDomainView("product", "incidents")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["incidents"]
      );
      expect(getRuntimeDomainView("product", "incident-queue")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["incident-queue"]
      );
      expect(getRuntimeDomainView("product", "deployments")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["deployments"]
      );
      expect(getRuntimeDomainView("product", "code-reviews")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["code-reviews"]
      );
    });

    it("resolves projection 'engineering' and 'productengineering' to exact views", () => {
      expect(getRuntimeDomainView("engineering", "incidents")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["incidents"]
      );
      expect(getRuntimeDomainView("engineering", "deployments")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["deployments"]
      );
      expect(getRuntimeDomainView("productengineering", "incidents")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["incidents"]
      );
      expect(getRuntimeDomainView("productengineering", "code-reviews")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["code-reviews"]
      );
    });
  });

  describe("4. Probe View Key Candidates, Path Slugs, and Normalization", () => {
    it("handles leading and trailing slashes seamlessly", () => {
      expect(getRuntimeDomainView("account-success", "/renewals")).toBe(
        runtimeDomainViewMap["account-success"]?.["renewals"]
      );
      expect(getRuntimeDomainView("account-success", "renewals/")).toBe(
        runtimeDomainViewMap["account-success"]?.["renewals"]
      );
      expect(getRuntimeDomainView("account-success", "///renewals///")).toBe(
        runtimeDomainViewMap["account-success"]?.["renewals"]
      );
      expect(getRuntimeDomainView("product-engineering", "///incidents///")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["incidents"]
      );
    });

    it("handles nested path prefixes by checking base view slug", () => {
      expect(getRuntimeDomainView("account-success", "cs/renewals")).toBe(
        runtimeDomainViewMap["account-success"]?.["renewals"]
      );
      expect(getRuntimeDomainView("account-success", "account-success/risk-matrix")).toBe(
        runtimeDomainViewMap["account-success"]?.["risk-matrix"]
      );
      expect(getRuntimeDomainView("product-engineering", "views/incident-queue")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["incident-queue"]
      );
      expect(getRuntimeDomainView("product-engineering", "sub/deployments")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["deployments"]
      );
    });

    it("handles trimmed whitespace in viewId", () => {
      expect(getRuntimeDomainView("account-success", "  renewals  ")).toBe(
        runtimeDomainViewMap["account-success"]?.["renewals"]
      );
      expect(getRuntimeDomainView("product-engineering", "  incidents  ")).toBe(
        runtimeDomainViewMap["product-engineering"]?.["incidents"]
      );
    });
  });

  describe("5. Probe Negative Boundaries, Invalid Inputs, and Prototype Pollution", () => {
    it("returns undefined for unknown views and unknown domains without throwing", () => {
      expect(getRuntimeDomainView("account-success", "unknown-view-xyz")).toBeUndefined();
      expect(getRuntimeDomainView("product-engineering", "fake-view-999")).toBeUndefined();
      expect(getRuntimeDomainView("fake-domain-xyz", "dashboard")).toBeUndefined();
      expect(getRuntimeDomainView("", "")).toBeUndefined();
      expect(getRuntimeDomainView("   ", "   ")).toBeUndefined();
      expect(getRuntimeDomainView("///", "///")).toBeUndefined();
      expect(getRuntimeDomainView("account-success", "")).toBeUndefined();
      expect(getRuntimeDomainView("", "renewals")).toBeUndefined();
    });

    it("documents Object prototype behavior in direct map lookups vs Set guard", () => {
      // Direct prototype properties on Object
      const protoRes = getRuntimeDomainView("account-success", "__proto__");
      const toStringRes = getRuntimeDomainView("account-success", "toString");
      const valueOfRes = getRuntimeDomainView("account-success", "valueOf");
      const constructorRes = getRuntimeDomainView("account-success", "constructor");

      // An unhardened object lookup returns Object.prototype properties
      expect(protoRes).toBeDefined();
      expect(typeof toStringRes).toBe("function");
      expect(typeof valueOfRes).toBe("function");
      expect(typeof constructorRes).toBe("function");

      // Whereas hasRuntimeDomainView properly guards against prototype properties using Set.prototype.has
      expect(hasRuntimeDomainView("account-success", "__proto__")).toBe(false);
      expect(hasRuntimeDomainView("account-success", "toString")).toBe(false);
      expect(hasRuntimeDomainView("account-success", "valueOf")).toBe(false);
      // Note: Passing Object prototype names like "toString" as a domain throws in hasRuntimeDomainView due to unhardened plain object indexing (captured in adversarial review)
      expect(() => hasRuntimeDomainView("toString", "toString")).toThrow();
    });
  });

  describe("6. Probe Index & Runtime Map Synchronization", () => {
    it("verifies runtimeDomainViewMap contains all reconciled critical views", () => {
      const csKeys = Object.keys(runtimeDomainViewMap["account-success"] ?? {});
      expect(csKeys).toBeDefined();
      expect(csKeys).toContain("renewals");
      expect(csKeys).toContain("risk-matrix");
      expect(csKeys).toContain("at-risk");

      const peKeys = Object.keys(runtimeDomainViewMap["product-engineering"] ?? {});
      expect(peKeys).toBeDefined();
      expect(peKeys).toContain("incidents");
      expect(peKeys).toContain("incident-queue");
      expect(peKeys).toContain("deployments");
      expect(peKeys).toContain("code-reviews");
    });

    it("verifies hasRuntimeDomainView returns true for canonical and projection queries", () => {
      expect(hasRuntimeDomainView("account-success", "renewals")).toBe(true);
      expect(hasRuntimeDomainView("account-success", "risk-matrix")).toBe(true);
      expect(hasRuntimeDomainView("account-success", "at-risk")).toBe(true);
      expect(hasRuntimeDomainView("cs", "renewals")).toBe(true);
      expect(hasRuntimeDomainView("cs", "risk-matrix")).toBe(true);
      expect(hasRuntimeDomainView("cs", "at-risk")).toBe(true);

      expect(hasRuntimeDomainView("product-engineering", "incidents")).toBe(true);
      expect(hasRuntimeDomainView("product-engineering", "incident-queue")).toBe(true);
      expect(hasRuntimeDomainView("product-engineering", "deployments")).toBe(true);
      expect(hasRuntimeDomainView("product-engineering", "code-reviews")).toBe(true);
      expect(hasRuntimeDomainView("product", "incidents")).toBe(true);
      expect(hasRuntimeDomainView("product", "incident-queue")).toBe(true);
      expect(hasRuntimeDomainView("engineering", "deployments")).toBe(true);
      expect(hasRuntimeDomainView("engineering", "code-reviews")).toBe(true);
    });

    it("verifies hasRuntimeDomainView returns false for invalid queries", () => {
      expect(hasRuntimeDomainView("account-success", "non-existent-view")).toBe(false);
      expect(hasRuntimeDomainView("invalid-domain", "renewals")).toBe(false);
    });
  });

  describe("7. Probe Authentic Module Exports & Component Disjointness", () => {
    it("verifies distinct export identities and non-conflation of underlying modules", async () => {
      // Load real underlying modules
      const renewalsMod = await import("./account-success/renewals-view");
      const riskMatrixMod = await import("./account-success/risk-matrix-view");
      const atRiskMod = await import("./account-success/views/at-risk-view");
      const successPlansMod = await import(
        "@/components/domain-views/account-success/views/success-plans-view"
      );
      const riskRegisterMod = await import(
        "@/components/domain-views/account-success/views/risk-register-view"
      );
      const accountHealthMod = await import(
        "@/components/domain-views/account-success/views/account-health-view"
      );

      const incidentMod = await import("./product-engineering/views/incident-queue-view");
      const deploymentsMod = await import("./product-engineering/views/deployments-view");
      const codeReviewsMod = await import("./product-engineering/views/code-reviews-view");
      const bugsMod = await import("./product-engineering/product-views");

      // Verify all critical exports exist and are functions
      expect(typeof renewalsMod.RenewalsView).toBe("function");
      expect(typeof riskMatrixMod.RiskMatrixView).toBe("function");
      expect(typeof atRiskMod.CSAtRiskView).toBe("function");
      expect(typeof incidentMod.ProductEngineeringIncidentQueueView).toBe("function");
      expect(typeof deploymentsMod.ProductEngineeringDeploymentsView).toBe("function");
      expect(typeof codeReviewsMod.ProductEngineeringCodeReviewsView).toBe("function");

      // Verify authentic components are strictly disjoint from the legacy fallbacks
      expect(renewalsMod.RenewalsView).not.toBe(successPlansMod.SuccessPlansView);
      expect(riskMatrixMod.RiskMatrixView).not.toBe(riskRegisterMod.RiskRegisterView);
      expect(atRiskMod.CSAtRiskView).not.toBe(accountHealthMod.AccountHealthView);
      expect(incidentMod.ProductEngineeringIncidentQueueView).not.toBe(bugsMod.ProductBugsView);

      // Verify default export lineage parity where applicable
      expect(incidentMod.default).toBe(incidentMod.ProductEngineeringIncidentQueueView);
      expect(deploymentsMod.default).toBe(deploymentsMod.ProductEngineeringDeploymentsView);
      expect(codeReviewsMod.default).toBe(codeReviewsMod.ProductEngineeringCodeReviewsView);
    });
  });
});
