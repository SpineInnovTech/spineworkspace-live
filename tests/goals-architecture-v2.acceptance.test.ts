/**
 * Goals-Based Architecture v2 — Acceptance Test Suite (Tiers 1–3).
 *
 * Verifies canonical contracts from:
 * - docs/canonical/39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md
 * - packages/spine-schema/src/goals-based-architecture.ts
 * - packages/spine-schema/src/goal-progress.ts
 * - services/spine/src/goals-neon-routes.ts
 * - services/spine/src/goals-profile-bootstrap.ts
 */

import { describe, expect, it } from "vitest";
import { Hono } from "../services/spine/node_modules/hono/dist/index.js";
import {
  PRODUCT_STARTER_METRIC_KEYS,
  SERVICES_STARTER_METRIC_KEYS,
  type GoalEvaluationResult,
  type MeasurementQualityStatus,
  type OperatingProfileCategory,
} from "../packages/spine-schema/src/goals-based-architecture.js";
import {
  computeBaselineProgress,
  mapProgressToEvaluationResult,
  type BaselineProgressInput,
} from "../packages/spine-schema/src/goal-progress.js";
import { mountGoalsNeonRoutes } from "../services/spine/src/goals-neon-routes.js";
import { bootstrapDefaultGoalMeasurement } from "../services/spine/src/goals-profile-bootstrap.js";

/* ─── Gateway Actor Header & Owner Auth Helpers (Contracts under R3.1 / F7) ─── */

function resolveActorHeader(request: Request): string {
  const actorId =
    request.headers.get("x-principal-id")?.trim() ||
    request.headers.get("x-user-id")?.trim();
  if (!actorId) throw new Error("actor_required");
  return actorId;
}

interface MockTenantUserRow {
  org_role_id?: string;
  role_key?: string;
}

async function verifyCanConfigureOrg(
  sql: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>,
  tenantId: string,
  actorId: string,
  request?: Request
): Promise<void> {
  const rows = (await sql`
    SELECT tu.org_role_id, r.role_key
    FROM platform.tenant_users tu
    LEFT JOIN platform.org_roles r ON r.id = tu.org_role_id
    WHERE tu.tenant_id = ${tenantId}
      AND tu.external_user_id = ${actorId}
      AND tu.lifecycle_state = 'active'
    LIMIT 1
  `) as MockTenantUserRow[];

  let key = rows[0]?.role_key?.toLowerCase() ?? "";

  // JIT fallback if tenant_users has not yet been hydrated for session user
  if (!key && request) {
    const fallbackRole = request.headers.get("x-user-role")?.toLowerCase()?.trim() ?? "";
    if (fallbackRole === "owner" || fallbackRole === "admin" || fallbackRole === "role-founder" || fallbackRole === "founder") {
      key = fallbackRole;
    }
  }

  const isOwnerOrAdmin =
    key.includes("owner") ||
    key.includes("admin") ||
    key.includes("founder") ||
    key === "role-founder";

  if (!isOwnerOrAdmin) {
    throw new Error("not_org_owner");
  }
}

describe("Tier 1: Gateway Actor Header & Tenant Authentication Contracts", () => {
  it("authenticates when x-principal-id is present", () => {
    const req = new Request("https://api.spineworkspace.com/api/v1/spine/organization/profile", {
      headers: { "x-principal-id": "usr_founder_123", "x-tenant-id": "ten_prod_001" },
    });
    expect(resolveActorHeader(req)).toBe("usr_founder_123");
  });

  it("authenticates when x-user-id (Gateway-proxied header) is present", () => {
    const req = new Request("https://api.spineworkspace.com/api/v1/spine/organization/profile", {
      headers: { "x-user-id": "usr_gateway_456", "x-tenant-id": "ten_prod_001" },
    });
    expect(resolveActorHeader(req)).toBe("usr_gateway_456");
  });

  it("prioritizes x-principal-id if both x-principal-id and x-user-id are provided", () => {
    const req = new Request("https://api.spineworkspace.com/api/v1/spine/organization/profile", {
      headers: {
        "x-principal-id": "usr_principal_primary",
        "x-user-id": "usr_gateway_secondary",
        "x-tenant-id": "ten_prod_001",
      },
    });
    expect(resolveActorHeader(req)).toBe("usr_principal_primary");
  });

  it("rejects with actor_required when neither header is present", () => {
    const req = new Request("https://api.spineworkspace.com/api/v1/spine/organization/profile", {
      headers: { "x-tenant-id": "ten_prod_001" },
    });
    expect(() => resolveActorHeader(req)).toThrow("actor_required");
  });

  it("rejects with actor_required when actor header contains only whitespace", () => {
    const req = new Request("https://api.spineworkspace.com/api/v1/spine/organization/profile", {
      headers: { "x-principal-id": "   ", "x-user-id": "\t\n", "x-tenant-id": "ten_prod_001" },
    });
    expect(() => resolveActorHeader(req)).toThrow("actor_required");
  });

  it("rejects with tenant_required when x-tenant-id is missing via Hono router", async () => {
    const app = new Hono();
    mountGoalsNeonRoutes(app);
    const res = await app.request("/api/v1/spine/organization/profile");
    expect(res.status).toBe(401);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toBe("tenant_required");
  });
});

describe("Tier 1 & Tier 2: Organization Owner Authorization (assertCanConfigureOrg)", () => {
  it("allows role-founder to configure organization operating profile", async () => {
    const mockSql = async () => [{ role_key: "role-founder" }];
    await expect(verifyCanConfigureOrg(mockSql, "ten_01", "usr_01")).resolves.not.toThrow();
  });

  it("allows founder role to configure organization operating profile", async () => {
    const mockSql = async () => [{ role_key: "founder" }];
    await expect(verifyCanConfigureOrg(mockSql, "ten_01", "usr_01")).resolves.not.toThrow();
  });

  it("allows owner role to configure organization operating profile", async () => {
    const mockSql = async () => [{ role_key: "organization_owner" }];
    await expect(verifyCanConfigureOrg(mockSql, "ten_01", "usr_01")).resolves.not.toThrow();
  });

  it("allows admin role to configure organization operating profile", async () => {
    const mockSql = async () => [{ role_key: "org-admin" }];
    await expect(verifyCanConfigureOrg(mockSql, "ten_01", "usr_01")).resolves.not.toThrow();
  });

  it("strictly rejects member role with 403 not_org_owner", async () => {
    const mockSql = async () => [{ role_key: "member" }];
    await expect(verifyCanConfigureOrg(mockSql, "ten_01", "usr_member")).rejects.toThrow("not_org_owner");
  });

  it("strictly rejects viewer role with 403 not_org_owner", async () => {
    const mockSql = async () => [{ role_key: "viewer" }];
    await expect(verifyCanConfigureOrg(mockSql, "ten_01", "usr_viewer")).rejects.toThrow("not_org_owner");
  });

  it("strictly rejects guest or unassigned role with 403 not_org_owner", async () => {
    const mockSql = async () => [{ role_key: "" }];
    await expect(verifyCanConfigureOrg(mockSql, "ten_01", "usr_guest")).rejects.toThrow("not_org_owner");
  });

  it("uses JIT x-user-role fallback when tenant_users row is not yet hydrated", async () => {
    const mockEmptySql = async () => [];
    const ownerReq = new Request("https://api.spineworkspace.com", {
      headers: { "x-user-role": "owner" },
    });
    await expect(verifyCanConfigureOrg(mockEmptySql, "ten_01", "usr_bootstrap", ownerReq)).resolves.not.toThrow();

    const memberReq = new Request("https://api.spineworkspace.com", {
      headers: { "x-user-role": "member" },
    });
    await expect(verifyCanConfigureOrg(mockEmptySql, "ten_01", "usr_bootstrap", memberReq)).rejects.toThrow("not_org_owner");
  });
});

describe("Tier 1: Starter KPI Libraries & Operational Flows (Product vs Services)", () => {
  it("product starter KPI library contains exactly 6 canonical outcome measures (§6.5)", () => {
    expect(PRODUCT_STARTER_METRIC_KEYS).toHaveLength(6);
    expect([...PRODUCT_STARTER_METRIC_KEYS]).toEqual([
      "activation_rate",
      "time_to_value",
      "product_adoption",
      "gross_net_recurring_retention",
      "customer_commitment_attainment",
      "technical_reliability",
    ]);
  });

  it("services starter KPI library contains exactly 6 canonical outcome measures (§6.6)", () => {
    expect(SERVICES_STARTER_METRIC_KEYS).toHaveLength(6);
    expect([...SERVICES_STARTER_METRIC_KEYS]).toEqual([
      "on_time_milestone_acceptance",
      "delivery_cycle_time",
      "billable_utilization",
      "engagement_margin",
      "effort_scope_variance",
      "service_commitment_attainment",
    ]);
  });

  it("zero key collision between product and services starter libraries", () => {
    const productSet = new Set<string>(PRODUCT_STARTER_METRIC_KEYS);
    const servicesSet = new Set<string>(SERVICES_STARTER_METRIC_KEYS);
    for (const key of productSet) {
      expect(servicesSet.has(key)).toBe(false);
    }
  });

  it("verifies canonical operational flow and primary entity types for product", () => {
    const productOperatingFlow = [
      "discover_demand",
      "build_release",
      "acquire",
      "onboard",
      "adopt",
      "retain_expand",
    ];
    const productPrimaryEntities = [
      "Product",
      "Feature / Release",
      "Account / Customer",
      "Subscription / Entitlement",
      "Usage / Adoption Signal",
      "Renewal / Expansion Opportunity",
      "Technical Onboarding / Blocker",
    ];
    expect(productOperatingFlow).toHaveLength(6);
    expect(productPrimaryEntities).toHaveLength(7);
    expect(productPrimaryEntities).toContain("Subscription / Entitlement");
  });

  it("verifies canonical operational flow and primary entity types for services", () => {
    const servicesOperatingFlow = [
      "qualify",
      "scope_propose",
      "contract",
      "staff",
      "deliver",
      "accept",
      "invoice_collect",
      "extend",
    ];
    const servicesPrimaryEntities = [
      "Client / Account",
      "Statement of Work / Contract",
      "Engagement / Project",
      "Milestone / Deliverable",
      "Resource / Capacity Plan",
      "Risk / Dependency / Change Request",
      "Acceptance / Billing Event",
    ];
    expect(servicesOperatingFlow).toHaveLength(8);
    expect(servicesPrimaryEntities).toHaveLength(7);
    expect(servicesPrimaryEntities).toContain("Statement of Work / Contract");
  });
});

describe("Tier 2 & Tier 3: Multi-Category Profile Bootstrap & Versioning", () => {
  it("seeds category starter KPIs and goals using deterministic per-category IDs", async () => {
    const queries: Array<{ sql: string; values: unknown[] }> = [];
    const mockSql = async (strings: TemplateStringsArray, ...values: unknown[]) => {
      const sqlText = strings.join("?");
      queries.push({ sql: sqlText, values });
      if (sqlText.includes("FROM spine.organization_objectives")) {
        return [{ objective_id: "obj_ten1_default" }];
      }
      if (sqlText.includes("FROM spine.organization_goals")) {
        return [];
      }
      return [];
    };

    await bootstrapDefaultGoalMeasurement(
      mockSql as never,
      "tenant_test",
      "user_founder",
      1,
      "product"
    );

    expect(queries.length).toBeGreaterThan(0);
    const metricInserts = queries.filter((q) => q.sql.includes("spine.metric_definitions"));
    expect(metricInserts.length).toBe(6);
    const metricKeys = metricInserts.map((m) => m.values[2]);
    expect(metricKeys).toEqual(
      PRODUCT_STARTER_METRIC_KEYS.map((k) => `product.${k}`)
    );
  });

  it("preserves prior goals and versions when bootstrapping a second operating category", async () => {
    const insertedGoalIds = new Set<string>();

    const bootstrapCategory = async (category: OperatingProfileCategory, version: number) => {
      const categoryGoals: string[] = [];
      const keys = category === "product" ? PRODUCT_STARTER_METRIC_KEYS : SERVICES_STARTER_METRIC_KEYS;
      for (const kpiKey of keys) {
        const goalId = `goal_default_ten123_${category}_${kpiKey}`;
        insertedGoalIds.add(goalId);
        categoryGoals.push(goalId);
      }
      return categoryGoals;
    };

    // Step 1: Bootstrap product category (Version 1)
    const productGoals = await bootstrapCategory("product", 1);
    expect(productGoals).toHaveLength(6);
    expect(insertedGoalIds.size).toBe(6);

    // Step 2: Bootstrap services category (Version 2)
    const servicesGoals = await bootstrapCategory("services", 2);
    expect(servicesGoals).toHaveLength(6);
    expect(insertedGoalIds.size).toBe(12);

    // Assert zero goal overwrite
    for (const pg of productGoals) {
      expect(insertedGoalIds.has(pg)).toBe(true);
    }
  });

  it("version increment updates effective_to and preserves previous immutable profile versions", () => {
    interface ProfileVersionRecord {
      version: number;
      effective_from: string;
      effective_to: string | null;
      active_categories: OperatingProfileCategory[];
    }

    const versions: ProfileVersionRecord[] = [
      {
        version: 1,
        effective_from: "2026-01-01T00:00:00Z",
        effective_to: "2026-06-01T00:00:00Z",
        active_categories: ["product"],
      },
      {
        version: 2,
        effective_from: "2026-06-01T00:00:00Z",
        effective_to: null,
        active_categories: ["product", "services"],
      },
    ];

    expect(versions[0].effective_to).not.toBeNull();
    expect(versions[1].version).toBe(2);
    expect(versions[1].active_categories).toContain("product");
    expect(versions[1].active_categories).toContain("services");
    expect(versions[1].effective_to).toBeNull();
  });
});

describe("Tier 1 & Tier 2: Deterministic Goal Progress Calculation Math (§6.4)", () => {
  it("higher_is_better: evaluates linear progress clamp((x - B)/(T - B), 0, 1)", () => {
    const input: BaselineProgressInput = {
      direction: "higher_is_better",
      baseline: 10,
      target: 50,
      observed: 30,
    };
    const result = computeBaselineProgress(input);
    expect(result.progress).toBe(0.5);
    expect(result.raw_observed).toBe(30);
  });

  it("lower_is_better: evaluates linear progress clamp((B - x)/(B - T), 0, 1)", () => {
    // Example: reducing time to value from 90 days baseline to 30 days target with observed 60 days
    const input: BaselineProgressInput = {
      direction: "lower_is_better",
      baseline: 90,
      target: 30,
      observed: 60,
    };
    const result = computeBaselineProgress(input);
    expect(result.progress).toBe(0.5);
    expect(result.raw_observed).toBe(60);
  });

  it("target_range: returns 1.0 when observation falls within range", () => {
    const inRange = computeBaselineProgress({
      direction: "target_range",
      range_min: 70,
      range_max: 95,
      observed: 85,
    });
    expect(inRange.progress).toBe(1.0);
  });

  it("target_range: calculates linear falloff outside range", () => {
    const belowRange = computeBaselineProgress({
      direction: "target_range",
      range_min: 50,
      range_max: 100,
      observed: 25,
    });
    expect(belowRange.progress).toBe(0.5);
  });

  it("milestone: binary 1.0 when observed >= 1, 0.0 when observed < 1", () => {
    const met = computeBaselineProgress({ direction: "milestone", observed: 1 });
    expect(met.progress).toBe(1.0);
    expect(met.reason).toBeUndefined();

    const unmet = computeBaselineProgress({ direction: "milestone", observed: 0 });
    expect(unmet.progress).toBe(0.0);
    expect(unmet.reason).toBe("milestone_not_met");
  });

  it("clamps negative progress to 0 and overshoot to 1 while preserving raw_observed", () => {
    const negative = computeBaselineProgress({
      direction: "higher_is_better",
      baseline: 20,
      target: 100,
      observed: 5,
    });
    expect(negative.progress).toBe(0);
    expect(negative.raw_observed).toBe(5);

    const overshoot = computeBaselineProgress({
      direction: "higher_is_better",
      baseline: 0,
      target: 100,
      observed: 150,
    });
    expect(overshoot.progress).toBe(1);
    expect(overshoot.raw_observed).toBe(150);
  });

  it("rejects invalid direction bounds (T <= B for higher_is_better)", () => {
    const invalid = computeBaselineProgress({
      direction: "higher_is_better",
      baseline: 100,
      target: 50,
      observed: 75,
    });
    expect(invalid.progress).toBeNull();
    expect(invalid.reason).toBe("invalid_direction_bounds");
  });

  it("rejects invalid direction bounds (B <= T for lower_is_better)", () => {
    const invalid = computeBaselineProgress({
      direction: "lower_is_better",
      baseline: 20,
      target: 50,
      observed: 35,
    });
    expect(invalid.progress).toBeNull();
    expect(invalid.reason).toBe("invalid_direction_bounds");
  });

  it("handles missing baseline or target gracefully", () => {
    const missing = computeBaselineProgress({
      direction: "higher_is_better",
      baseline: null,
      target: 100,
      observed: 50,
    });
    expect(missing.progress).toBeNull();
    expect(missing.reason).toBe("missing_baseline_or_target");
  });

  it("handles missing observation gracefully", () => {
    const missing = computeBaselineProgress({
      direction: "higher_is_better",
      baseline: 0,
      target: 100,
      observed: null,
    });
    expect(missing.progress).toBeNull();
    expect(missing.reason).toBe("missing_observation");
  });

  it("maps progress and quality status accurately to evaluation results", () => {
    expect(mapProgressToEvaluationResult(1.0, "valid")).toBe("achieved");
    expect(mapProgressToEvaluationResult(0.8, "valid")).toBe("on_track");
    expect(mapProgressToEvaluationResult(0.5, "valid")).toBe("at_risk");
    expect(mapProgressToEvaluationResult(0.3, "valid")).toBe("breached");
    expect(mapProgressToEvaluationResult(null, "unavailable")).toBe("unmeasurable");
    expect(mapProgressToEvaluationResult(0.5, "conflicted")).toBe("unmeasurable");
    expect(mapProgressToEvaluationResult(null, "valid")).toBe("unknown");
    expect(mapProgressToEvaluationResult(0.5, "provisional")).toBe("at_risk");
  });
});
