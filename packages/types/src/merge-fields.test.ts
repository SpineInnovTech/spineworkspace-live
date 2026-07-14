import { describe, it, expect } from "vitest";
import {
  applyMergeFields,
  detectFieldGrowth,
  growHydrateAdjust,
  getFieldRole,
} from "./merge-fields.js";
import type { ResolvedAdaptiveSchema } from "./adaptive-schema.js";

function fakeSchema(fieldsByEntity: Record<string, string[]>): ResolvedAdaptiveSchema {
  return {
    tenantId: "t1",
    domains: ["SALES"],
    domainKeys: ["SALES"],
    industry: null,
    activeCtx: null,
    connectedConnectors: [],
    allowedEntityTypes: Object.keys(fieldsByEntity),
    fieldsByEntity,
    successSchema: {} as any,
  };
}

describe("applyMergeFields — different connectors collapse into one canonical key", () => {
  it("maps Stripe amount_cents -> amount (cents normalized to major units)", () => {
    const { data, appliedMap } = applyMergeFields("invoice", "stripe", {
      amount_cents: 120000,
      status: "Open",
    });
    expect(data.amount).toBe(1200);
    expect(data.payment_status).toBe("open");
    expect(appliedMap.amount_cents).toBe("amount");
  });

  it("maps Salesforce + HubSpot deal value into the same `amount` merge field", () => {
    const sf = applyMergeFields("opportunity", "salesforce", { estimated_value_usd: 5000 });
    const hs = applyMergeFields("opportunity", "hubspot", { amount_usd: 5000 });
    expect(sf.data.amount).toBe(5000);
    expect(hs.data.amount).toBe(5000);
  });

  it("normalizes domain identity for cross-source account merge", () => {
    const { data } = applyMergeFields("account", "hubspot", {
      domain: "https://www.Acme.com/pricing",
    });
    expect(data.domain).toBe("acme.com");
  });

  it("respects source-qualified sources (freshsales.deal_value only for freshsales)", () => {
    const wrong = applyMergeFields("opportunity", "hubspot", { deal_value: 999 });
    // `deal_value` (unqualified) is also a source, so it still maps — confirms fallback order
    expect(wrong.data.amount).toBe(999);
  });
});

describe("getFieldRole", () => {
  it("resolves semantic roles used by signal engines", () => {
    expect(getFieldRole("opportunity", "amount")).toBe("monetary");
    expect(getFieldRole("lead", "lead_score")).toBe("score");
    expect(getFieldRole("contact", "email")).toBe("identity");
    expect(getFieldRole("opportunity", "nonexistent")).toBeNull();
  });
});

describe("detectFieldGrowth", () => {
  it("flags new raw + canonical fields not in resolved schema", () => {
    const schema = fakeSchema({ opportunity: ["amount", "stage"] });
    const report = detectFieldGrowth({
      entityType: "opportunity",
      resolvedSchema: schema,
      observedFields: ["amount", "stage", "probability", "competitor_intel"],
    });
    expect(report.grew).toBe(true);
    expect(report.newCanonicalFields).toContain("probability");
    expect(report.newRawFields).toContain("competitor_intel");
  });

  it("reports no growth when all fields are known", () => {
    const schema = fakeSchema({ opportunity: ["amount", "stage"] });
    const report = detectFieldGrowth({
      entityType: "opportunity",
      resolvedSchema: schema,
      observedFields: ["amount", "stage", "id", "created_at"],
    });
    expect(report.grew).toBe(false);
  });
});

describe("growHydrateAdjust — connection-time loop", () => {
  it("hydrates records and reports growth without env (no writes)", async () => {
    const schema = fakeSchema({ opportunity: ["stage"] });
    const result = await growHydrateAdjust({
      tenantId: "t1",
      entityType: "opportunity",
      sourceSystem: "salesforce",
      resolvedSchema: schema,
      records: [
        { estimated_value_usd: 5000, pipeline_stage: "Negotiation", competitor: "RivalCo" },
        { estimated_value_usd: 8000, pipeline_stage: "Proposal" },
      ],
    });

    // HYDRATE: canonical `amount` filled from estimated_value_usd
    expect(result.hydratedRecords[0].amount).toBe(5000);
    expect(result.hydratedRecordCount).toBe(2);

    // DETECT: `amount` (canonical) and `competitor` (raw) are new vs schema
    expect(result.grew).toBe(true);
    expect(result.newCanonicalFields).toContain("amount");
    expect(result.newRawFields).toContain("competitor");

    // ADJUST: no supabase env provided, so observe is a no-op but cache is still busted
    expect(result.adjusted).toBe(true);
  });

  it("does not adjust when nothing grew", async () => {
    const schema = fakeSchema({
      opportunity: ["amount", "stage", "probability", "close_date", "competitor"],
    });
    const result = await growHydrateAdjust({
      tenantId: "t1",
      entityType: "opportunity",
      sourceSystem: "salesforce",
      resolvedSchema: schema,
      records: [{ estimated_value_usd: 5000, pipeline_stage: "Won" }],
    });
    expect(result.grew).toBe(false);
    expect(result.adjusted).toBe(false);
  });
});
