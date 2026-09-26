import { describe, it, expect, vi } from "vitest";
import { TOOL_CATALOG, DISPATCHED_TOOLS, dispatchTool } from "./dispatch";
import { discoverCapabilities } from "../gateway/discovery";
import { routeCapability } from "../gateway/router";

const principal = {
  userId: "K3host-claude",
  tenantId: "iw-customer-zero",
  workId: "wrk-from-header",
  roles: [],
  permissions: [],
  allowedDomains: [],
  allowedConnectors: [],
  connectedConnectors: [],
  authMethod: "oauth",
  requestId: "req-1",
} as any;

function governStub(response: { status?: number; body?: unknown; text?: string } = {}) {
  const calls: Request[] = [];
  const fetch = vi.fn(async (req: Request) => {
    calls.push(req);
    const text = response.text ?? JSON.stringify(response.body ?? { success: true });
    return new Response(text, { status: response.status ?? 200 });
  });
  return { binding: { fetch }, calls };
}

const RETIRED = [
  "get_account_context",
  "get_work_context",
  "get_entity_360",
  "get_activity",
  "get_decisions",
  "get_kpis",
  "get_signals",
  "get_pending_approvals",
  "get_relationships",
  "get_risks",
  "search_context",
  "propose_action",
  "get_health_summary",
  "get_renewal_status",
  "get_expansion_opportunities",
  "delegate_to_agent",
  "get_agent_status",
  "list_agents",
  "approve_proposal",
  "reject_proposal",
  "spine_connector_list",
  "govern_list_approvals",
  "govern_decide",
  "a2a_delegate",
];

describe("Spine MCP catalog truth", () => {
  it("advertises exactly the dispatch table and nothing speculative", async () => {
    const tools = await discoverCapabilities(principal, {} as any);
    expect(tools.map((t) => t.name).sort()).toEqual(TOOL_CATALOG.map((t) => t.name).sort());
  });

  it("does not advertise or route any retired dead capability", async () => {
    for (const name of RETIRED) {
      expect(DISPATCHED_TOOLS.has(name)).toBe(false);
      const res = await routeCapability(name, {}, principal, {} as any);
      expect(res.success).toBe(false);
      expect(res.error).toBe(`Unknown capability: ${name}`);
    }
  });

  it("gives hosts no governance decision capability", () => {
    const names = TOOL_CATALOG.map((t) => t.name);
    expect(names.some((n) => /approve|decide|reject/.test(n))).toBe(false);
    expect(names).toEqual(
      expect.arrayContaining(["get_available_actions", "prepare_action", "get_action_plan"])
    );
  });

  it("treats a plain-text 2xx from a backing service as a failure, not success", async () => {
    const { binding } = governStub({ text: "OK: https://agent_registry.internal/api/agents" });
    const result = await dispatchTool("agents_list", {}, principal, {
      AGENT_REGISTRY: binding,
    } as any);
    expect(String(result.error)).toContain("non_contract_response");
  });
});

describe("prepare_action — CapabilityIntent to Govern", () => {
  it("asks Govern for an immutable plan as an agent actor, bound to tenant and Work", async () => {
    const { binding, calls } = governStub({
      body: {
        success: true,
        execution_plan: { id: "plan-1" },
        governance_decision: { id: "dec-1", decision: "approval_required" },
      },
    });
    const result = await dispatchTool(
      "prepare_action",
      {
        capability_id: "work.comment.add",
        intent: "Add a test comment to the Customer Zero Work item",
        input: { body: "hello" },
        evidence: ["event:cognition:1", { id: "doc-1", kind: "document", summary: "s" }],
      },
      principal,
      { GOVERN: binding, GOVERN_SERVICE_SECRET: "svc-secret" } as any
    );

    expect(calls).toHaveLength(1);
    const req = calls[0];
    expect(new URL(req.url).pathname).toBe("/v1/capability/prepare");
    expect(req.method).toBe("POST");
    expect(req.headers.get("x-service-secret")).toBe("svc-secret");
    expect(req.headers.get("x-actor-type")).toBe("agent");
    expect(req.headers.get("x-actor-id")).toBe("K3host-claude");
    expect(req.headers.get("x-tenant-id")).toBe("iw-customer-zero");
    expect(req.headers.get("x-workspace-id")).toBe("iw-customer-zero");

    const body = (await req.json()) as any;
    expect(body.capability_id).toBe("work.comment.add");
    expect(body.origin).toBe("mcp");
    expect(body.work_id).toBe("wrk-from-header");
    expect(body.expected_effects).toEqual([
      { description: "Add a test comment to the Customer Zero Work item" },
    ]);
    expect(body.evidence.map((e: any) => [e.id, e.kind])).toEqual([
      ["event:cognition:1", "source_record"],
      ["doc-1", "document"],
    ]);
    expect(JSON.stringify(body)).not.toMatch(/secret|token|credential/i);

    expect((result as any).governance_decision.decision).toBe("approval_required");
  });

  it("fails closed without the Govern trusted-service secret", async () => {
    const { binding, calls } = governStub();
    const result = await dispatchTool(
      "prepare_action",
      { capability_id: "x", intent: "y" },
      principal,
      { GOVERN: binding } as any
    );
    expect(calls).toHaveLength(0);
    expect(String(result.error)).toContain("service secret unavailable");
  });

  it("refuses an intent without a capability or an expected effect", async () => {
    const { binding, calls } = governStub();
    const result = await dispatchTool("prepare_action", { intent: "y" }, principal, {
      GOVERN: binding,
      GOVERN_SERVICE_SECRET: "s",
    } as any);
    expect(calls).toHaveLength(0);
    expect(String(result.error)).toContain("capability_id and intent");
  });

  it("surfaces Govern refusals as errors, never as a usable plan", async () => {
    const { binding } = governStub({ status: 409, body: { success: false, result: { state: "failed" } } });
    const result = await dispatchTool(
      "prepare_action",
      { capability_id: "x", intent: "y" },
      principal,
      { GOVERN: binding, GOVERN_SERVICE_SECRET: "s" } as any
    );
    expect(String(result.error)).toContain("GOVERN 409");
  });

  it("reads a plan back by id through Govern", async () => {
    const { binding, calls } = governStub({ body: { found: true, plan: { id: "plan-1" } } });
    const result = await dispatchTool("get_action_plan", { plan_id: "plan-1" }, principal, {
      GOVERN: binding,
      GOVERN_SERVICE_SECRET: "s",
    } as any);
    expect(new URL(calls[0].url).pathname).toBe("/v1/capability/plans/plan-1");
    expect(calls[0].method).toBe("GET");
    expect((result as any).found).toBe(true);
  });
});
