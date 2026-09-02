import { describe, expect, it, vi } from "vitest";

import { assembleContinuity } from "./continuity-assembler";

describe("Continuity business context", () => {
  it("assembles governed tenant business context from server-side Spine configuration", async () => {
    const db = {
      prepare: vi.fn((sql: string) => ({
        bind: vi.fn(() => ({
          first: vi.fn(async () => {
            if (!sql.includes("tenant_spine_config")) return null;
            return {
              domains: JSON.stringify(["customer_success", "revenue"]),
              org_type: "b2b_saas",
              industry: "saas",
              company_size: "mid_market",
              user_type: "operator",
              department: "CUSTOMER_SUCCESS",
              twin_context: JSON.stringify({
                role: "Account Success Manager",
                businessContext: {
                  market_position: "leader",
                  strategic_priority: "retention",
                },
              }),
            };
          }),
          all: vi.fn(async () => ({ results: [] })),
        })),
      })),
    };

    const result = await assembleContinuity(db as unknown as D1Database, {
      tenantId: "tenant-123",
      userId: "user-456",
      role: "account_success",
    });

    expect(result.businessContext).toEqual({
      domains: ["customer_success", "revenue"],
      organization_type: "b2b_saas",
      industry: "saas",
      company_size: "mid_market",
      user_type: "operator",
      department: "CUSTOMER_SUCCESS",
      market_position: "leader",
      strategic_priority: "retention",
    });
  });
});
