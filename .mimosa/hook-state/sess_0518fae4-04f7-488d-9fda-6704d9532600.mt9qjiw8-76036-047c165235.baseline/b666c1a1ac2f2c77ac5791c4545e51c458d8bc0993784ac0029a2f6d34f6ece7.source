import { describe, expect, it, vi } from "vitest";

import { dispatchBridgeTool, resolveWorkbenchContinuity } from "./continuity-bridge";

const log = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
};

describe("Continuity Bridge business context", () => {
  it("includes the authenticated user's governed business context in continuity", async () => {
    const continuityFetch = vi.fn(async () =>
      Response.json({
        role: "ACCOUNT_SUCCESS",
        twinContext: {
          role: "Account Success Manager",
          department: "CUSTOMER_SUCCESS",
          industry: "saas",
        },
        scopes: { org: [], team: [], role: [], personal: [] },
        generatedAt: "2026-08-06T00:00:00.000Z",
      })
    );

    const result = (await dispatchBridgeTool(
      "get_my_continuity",
      {},
      { CONTINUITY: { fetch: continuityFetch } } as any,
      {
        tenant_id: "tenant-123",
        user_id: "user-456",
        roles: ["member"],
        scope: "continuity:read",
      },
      log as any
    )) as any;

    expect(result.business_context).toEqual({
      role: "ACCOUNT_SUCCESS",
      department: "CUSTOMER_SUCCESS",
      industry: "saas",
      current_work: null,
    });
    expect(result.authority).toEqual({
      tenant_id: "tenant-123",
      user_id: "user-456",
      role: "member",
    });
    expect(continuityFetch).toHaveBeenCalledOnce();
  });

  it("carries governed business context in the Workbench bundle used by Twin", async () => {
    const continuityFetch = vi.fn(async () =>
      Response.json({
        role: "ACCOUNT_SUCCESS",
        twinContext: {
          department: "CUSTOMER_SUCCESS",
          industry: "saas",
        },
        businessContext: {
          market_position: "leader",
          strategic_priority: "retention",
        },
        scopes: { org: [], team: [], role: [], personal: [] },
      })
    );

    const result = await resolveWorkbenchContinuity(
      { CONTINUITY: { fetch: continuityFetch } } as any,
      {
        tenant_id: "tenant-123",
        user_id: "user-456",
        roles: ["member"],
      },
      {
        eventId: "event-123",
        route: "/work/accounts/acct-7",
        viewId: "account-detail",
        contextType: "account",
        entityType: "account",
        entityId: "acct-7",
        eventType: "entity.focused",
        occurredAt: "2026-08-06T00:00:00.000Z",
      }
    );

    expect(result.continuityBundle.businessContext).toMatchObject({
      market_position: "leader",
      strategic_priority: "retention",
      role: "ACCOUNT_SUCCESS",
      department: "CUSTOMER_SUCCESS",
      industry: "saas",
      current_work: {
        type: "account",
        id: "acct-7",
        route: "/work/accounts/acct-7",
        view_id: "account-detail",
      },
    });
  });

  it.each([
    ["ask_twin", { question: "What changed?" }],
    ["assign_twin", { objective: "Prepare the renewal review" }],
  ])("inherits business context when %s is invoked", async (tool, args) => {
    const db = {
      prepare: vi.fn(() => ({
        bind: vi.fn(() => ({
          first: vi.fn(async () => ({
            tenant_id: "tenant-123",
            user_id: "user-456",
            context_id: "account:acct-7",
            role: "member",
            department: "CUSTOMER_SUCCESS",
            route: "/work/accounts/acct-7",
            view_id: "account-detail",
            context_type: "account",
            entity_type: "account",
            entity_id: "acct-7",
            work_id: null,
            event_type: "entity.focused",
            event_id: "event-123",
            occurred_at: "2026-08-06T00:00:00.000Z",
            correlation_id: null,
            metadata: JSON.stringify({ entityName: "Acme" }),
            updated_at: "2026-08-06T00:00:00.000Z",
            expires_at: "2099-08-06T00:00:00.000Z",
          })),
        })),
      })),
    };
    const continuityFetch = vi.fn(async () =>
      Response.json({
        role: "ACCOUNT_SUCCESS",
        twinContext: { department: "CUSTOMER_SUCCESS", industry: "saas" },
        businessContext: { market_position: "leader" },
        scopes: { org: [], team: [], role: [], personal: [] },
      })
    );

    const result = (await dispatchBridgeTool(
      tool,
      args,
      { DB: db, CONTINUITY: { fetch: continuityFetch } } as any,
      {
        tenant_id: "tenant-123",
        user_id: "user-456",
        roles: ["member"],
      },
      log as any
    )) as any;

    expect(result.business_context).toMatchObject({
      market_position: "leader",
      role: "ACCOUNT_SUCCESS",
      department: "CUSTOMER_SUCCESS",
      industry: "saas",
      current_work: {
        type: "account",
        id: "acct-7",
        route: "/work/accounts/acct-7",
        view_id: "account-detail",
      },
    });
  });
});
