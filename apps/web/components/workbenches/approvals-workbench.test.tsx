// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSearchParams } from "next/navigation";

import { ApprovalsWorkbench } from "./approvals-workbench";

const destination = {
  id: "approvals",
  label: "Approvals",
  href: "/workspace/approvals",
  group: "my-work",
} as never;

const candidate = {
  id: "mem-1",
  topic: "Churn signal detected for key account",
  category: "insight",
  content: "Usage dropped 40% after the last release on the largest deployment.",
  confidence: 0.82,
  lineage_ref: "sig-123",
  metadata: JSON.stringify({
    evidence: ["Usage metric trend from product usage"],
    risk: "medium",
    rationale: "Usage decline correlates with release 2.4.",
  }),
  created_at: "2026-10-03T10:00:00.000Z",
  updated_at: "2026-10-03T10:00:00.000Z",
  requested_by: "Twin",
  requested_at: "2026-10-03T11:00:00.000Z",
  request_source: "twin-observation",
  request_reason: "Proposed for organizational memory after signal triage.",
};

beforeEach(() => { vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams() as any); });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockFetch(response: Response) {
  vi.stubGlobal("fetch", vi.fn(async () => response));
}

describe("ApprovalsWorkbench", () => {
  it("shows a received host record, original fields and safe evidence links without calling it verified", async () => {
    const source = "https://github.com/example/repo/pull/7";
    mockFetch(Response.json({ data: [{ ...candidate, category: "host_observation", topic: "A real-source-shaped record",
      confidence: null, content: JSON.stringify({ body: "The pull request is closed.", observation: { state: "closed", title: "Source title" } }),
      metadata: JSON.stringify({ source_type: "host_observation", provider: "github", source_id: "example/repo#7",
        reported_host: "chatgpt", observed_at: "2026-11-01T12:00:00Z", evidence_refs: [source, "javascript:alert(1)"] }) }] }));
    render(<ApprovalsWorkbench destination={destination} />);
    expect(await screen.findByText("Received source record · Pending review")).toBeTruthy();
    expect(screen.getByText("The pull request is closed.")).toBeTruthy();
    expect(screen.getByText("chatgpt (reported)")).toBeTruthy();
    expect(screen.getByText("example/repo#7")).toBeTruthy();
    expect(screen.getByText(/"state": "closed"/)).toBeTruthy();
    expect(screen.getByRole("link", { name: source }).getAttribute("href")).toBe(source);
    expect(screen.queryByRole("link", { name: "javascript:alert(1)" })).toBeNull();
    expect(screen.queryByText(/Verified source/)).toBeNull();
  });
  it("renders live staged memory-promotion candidates from the pending read", async () => {
    mockFetch(new Response(JSON.stringify({ data: [candidate] }), { status: 200 }));

    render(<ApprovalsWorkbench destination={destination} />);

    expect(await screen.findByText("Churn signal detected for key account")).toBeTruthy();
    expect(screen.getByText("Memory")).toBeTruthy();
    expect(screen.getByText("Medium risk")).toBeTruthy();
    expect(screen.getByText("82%")).toBeTruthy();
    expect(screen.getByText(/Proposed by/)).toBeTruthy();
    // No fixture approvals from old hardcoded arrays.
    expect(screen.queryByText(/Q3 budget increase/)).toBeNull();
  });

  it("surfaces a tenant/role denial when the pending read returns 403", async () => {
    mockFetch(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }));

    render(<ApprovalsWorkbench destination={destination} />);

    expect(
      await screen.findByRole("status", { name: "Approvals unavailable" })
    ).toBeTruthy();
    expect(screen.getByText("You do not have access to these approvals.")).toBeTruthy();
  });

  it("renders an honest empty state when no candidates are staged", async () => {
    mockFetch(new Response(JSON.stringify({ data: [] }), { status: 200 }));

    render(<ApprovalsWorkbench destination={destination} />);

    expect(
      await screen.findByRole("status", { name: "No pending approvals" })
    ).toBeTruthy();
    expect(screen.getByText("No pending memory-promotion candidates for this tenant.")).toBeTruthy();
  });

  function approvalCard() {
    const title = screen.getByText("Churn signal detected for key account");
    return within(title.closest("div.rounded-xl") as HTMLElement);
  }

  it("posts a governed approve decision and reflects the approved status", async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/memory-promotion/pending")) {
        return new Response(JSON.stringify({ data: [candidate] }), { status: 200 });
      }
      if (url.includes("/api/memory-promotion/decision")) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ApprovalsWorkbench destination={destination} />);
    await screen.findByText("Churn signal detected for key account");

    const approveButton = (await screen.findByRole("button", {
      name: "Approve",
      hidden: true,
    })) as HTMLButtonElement;
    fireEvent.click(approveButton);

    await waitFor(() => {
      const decisionCall = fetchMock.mock.calls.find((c) =>
        String(typeof c[0] === "string" ? c[0] : c[0].url).includes("/api/memory-promotion/decision")
      );
      expect(decisionCall).toBeTruthy();
      const body = JSON.parse((decisionCall![1] as RequestInit).body as string) as Record<string, unknown>;
      expect(body.memory_id).toBe("mem-1");
      expect(body.decision).toBe("approve");
    });
    expect(await waitFor(() => expect(approvalCard().getByText("Approved")).toBeTruthy()));
  });

  it("surfaces the decision error when the promotion decision is denied", async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/memory-promotion/pending")) {
        return new Response(JSON.stringify({ data: [candidate] }), { status: 200 });
      }
      if (url.includes("/api/memory-promotion/decision")) {
        return new Response(
          JSON.stringify({ message: "Reviewer is not permitted to approve" }),
          { status: 403 }
        );
      }
      return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ApprovalsWorkbench destination={destination} />);
    await screen.findByText("Churn signal detected for key account");

    const approveButton = (await screen.findByRole("button", {
      name: "Approve",
      hidden: true,
    })) as HTMLButtonElement;
    fireEvent.click(approveButton);

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText("Reviewer is not permitted to approve")).toBeTruthy();
    // The candidate stays pending — a denied decision must not flip status.
    const card = approvalCard();
    await waitFor(() => expect(card.getByText("Pending")).toBeTruthy());
    expect(card.queryByText("Approved")).toBeNull();
  });

  it("loads capability plan from query params and submits to /api/capability/approve", async () => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams({ plan: "xpl_test_cap", decision: "gdc_test_dec" }) as any
    );

    const approvePayloads: any[] = [];
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/memory-promotion/pending")) {
        return new Response(JSON.stringify({ data: [] }), { status: 200 });
      }
      if (url.includes("/api/capability/plan")) {
        return new Response(
          JSON.stringify({
            ok: true,
            found: true,
            plan: {
              id: "xpl_test_cap",
              capabilityId: "communication:email:send",
              origin: "mcp",
              actorId: "actor_mcp_chatgpt",
              expectedEffects: ["Send introductory email to partner"],
              normalizedInput: { to: "partner@example.com" },
            },
            decision: {
              id: "gdc_test_dec",
              executionPlanId: "xpl_test_cap",
              decision: "approval_required",
              reasons: ["External communication policy requires human sign-off"],
              riskScore: 50,
            },
          }),
          { status: 200 }
        );
      }
      if (url.includes("/api/capability/approve")) {
        const body = typeof init?.body === "string" ? JSON.parse(init.body) : {};
        approvePayloads.push(body);
        return new Response(
          JSON.stringify({
            ok: true,
            approval_token: "apt_test_mock_token_123",
            execution_plan_id: "xpl_test_cap",
            governance_decision_id: "gdc_test_dec",
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ApprovalsWorkbench destination={destination} />);

    expect(await screen.findByText("Execute: communication:email:send")).toBeTruthy();
    expect(screen.getByText("Capability")).toBeTruthy();
    expect(screen.getByText(/Send introductory email to partner/)).toBeTruthy();

    const approveButton = (await screen.findByRole("button", {
      name: "Approve",
      hidden: true,
    })) as HTMLButtonElement;
    fireEvent.click(approveButton);

    await waitFor(() => {
      expect(approvePayloads).toHaveLength(1);
    });

    expect(approvePayloads[0]).toMatchObject({
      execution_plan_id: "xpl_test_cap",
      governance_decision_id: "gdc_test_dec",
    });

    await waitFor(() => {
      const card = within(
        screen.getByText("Execute: communication:email:send").closest("div.rounded-xl") as HTMLElement
      );
      expect(card.getByText("Approved")).toBeTruthy();
    });
  });
});
const authorizedPlan = {
  ok: true, found: true,
  plan: { id: "plan-real", tenantId: "tenant-1", workspaceId: "workspace-1", actorId: "actor-1", capabilityId: "email.send", normalizedInput: { to: "user@example.com" }, expectedEffects: ["Send the requested message"] },
  decision: { id: "decision-real", tenantId: "tenant-1", workspaceId: "workspace-1", executionPlanId: "plan-real", decision: "approval_required" },
};
function planQuery(plan = "plan-real") { vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams({ plan, decision: "decision-real" }) as any); }
function planFetch(planResponse: () => Promise<Response>, memoryResponse?: () => Promise<Response>) {
  const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
    if (input.startsWith("/api/memory-promotion/pending")) return memoryResponse ? memoryResponse() : new Response(JSON.stringify({ data: [] }));
    if (input.startsWith("/api/capability/plan")) return planResponse();
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("Requested capability plan authority", () => {
  it("keeps backend configuration details and unavailable counts out of the customer error state", async () => {
    planFetch(async () => response({}, 404), async () => response({ error: "PIPELINE_SERVICE_SECRET not configured" }, 503));
    render(<ApprovalsWorkbench destination={destination} />);
    const unavailable = await screen.findByRole("status", { name: "Approvals unavailable" });
    expect(unavailable.textContent).toContain("Pending approvals are unavailable. Refresh to try again.");
    expect(within(unavailable).getByRole("button", { name: "Retry approvals" })).toBeTruthy();
    expect(screen.queryByText(/PIPELINE_SERVICE_SECRET/)).toBeNull();
    expect(screen.queryByText("0")).toBeNull();
    expect(screen.queryByRole("status", { name: "No pending approvals" })).toBeNull();
  });
  it.each([
    [404, "This approval plan was not found. Check the link or refresh."],
    [401, "You do not have access to this approval plan."],
    [403, "You do not have access to this approval plan."],
    [503, "This approval plan is unavailable. Refresh to try again."],
  ])("does not manufacture an approval from a URL after HTTP %i", async (status, message) => {
    planQuery(); const fetchMock = planFetch(async () => response({ error: "unavailable" }, status as number));
    render(<ApprovalsWorkbench destination={destination} />);
    expect((await screen.findByRole("status", { name: "Requested approval unavailable" })).textContent).toContain(message);
    expect(screen.getByRole("button", { name: "Retry plan" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(screen.queryByText(/Host proposal received|Execute capability plan|90%|95%/)).toBeNull();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });
  it("distinguishes a network failure from an empty approvals queue", async () => {
    planQuery(); const fetchMock = planFetch(async () => { throw new Error("offline"); });
    render(<ApprovalsWorkbench destination={destination} />);
    expect((await screen.findByRole("status", { name: "Requested approval unavailable" })).textContent).toContain("This approval plan is unavailable.");
    expect(screen.queryByRole("status", { name: "No pending approvals" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });
  it.each([
    [null, "could not be verified"],
    [{ ...authorizedPlan, plan: { ...authorizedPlan.plan, id: "different-plan" } }, "could not be verified"],
    [{ ...authorizedPlan, decision: null }, "no current approval decision"],
    [{ ...authorizedPlan, decision: { ...authorizedPlan.decision, executionPlanId: "different-plan" } }, "does not match"],
    [{ ...authorizedPlan, decision: { ...authorizedPlan.decision, tenantId: "different-tenant" } }, "does not match"],
    [{ ...authorizedPlan, decision: { ...authorizedPlan.decision, decision: "denied" } }, "not permitted"],
    [{ ...authorizedPlan, decision: { ...authorizedPlan.decision, expiresAt: "2000-01-01T00:00:00Z" } }, "has expired"],
  ])("withholds approval for an incomplete or invalid authorized response %#", async (body, message) => {
    planQuery(); const fetchMock = planFetch(async () => response(body));
    render(<ApprovalsWorkbench destination={destination} />);
    expect((await screen.findByRole("status", { name: "Requested approval unavailable" })).textContent).toContain(message as string);
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });
  it("does not interpret a malformed successful response as a pending plan", async () => {
    planQuery(); planFetch(async () => new Response("not json", { status: 200 }));
    render(<ApprovalsWorkbench destination={destination} />);
    expect((await screen.findByRole("status", { name: "Requested approval unavailable" })).textContent).toContain("could not be verified");
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  });
  it("renders only reported plan details without invented verification, confidence or expiry", async () => {
    planQuery(); planFetch(async () => response(authorizedPlan));
    render(<ApprovalsWorkbench destination={destination} />);
    await screen.findByText("Execute: email.send");
    expect(screen.queryByText(/Host connection verified|Governance policy evaluated|95%|90%|Just now|Expires:|Low risk|confidence/)).toBeNull();
    expect((screen.getByRole("button", { name: "Reject" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();
  });
  it("keeps the plan source independent from unavailable memory candidates", async () => {
    planQuery(); planFetch(async () => response(authorizedPlan), async () => { throw new Error("memory offline"); });
    render(<ApprovalsWorkbench destination={destination} />);
    expect(await screen.findByText("Execute: email.send")).toBeTruthy();
    expect(screen.getByRole("status", { name: "Approvals unavailable" })).toBeTruthy();
    expect(screen.queryByRole("status", { name: "Requested approval unavailable" })).toBeNull();
  });
  it("discards a formerly loaded plan when refresh cannot verify it", async () => {
    planQuery(); let missing = false;
    planFetch(async () => missing ? response({}, 404) : response(authorizedPlan));
    render(<ApprovalsWorkbench destination={destination} />);
    await screen.findByText("Execute: email.send"); missing = true;
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await screen.findByRole("status", { name: "Requested approval unavailable" });
    expect(screen.queryByText("Execute: email.send")).toBeNull();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  });
  it("ignores a stale successful lookup after the requested plan changes", async () => {
    planQuery(); let resolveFirst!: (value: Response) => void;
    const first = new Promise<Response>((resolve) => { resolveFirst = resolve; });
    planFetch(async () => first);
    const { rerender } = render(<ApprovalsWorkbench destination={destination} />);
    await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2));
    planQuery("different-plan"); planFetch(async () => response({}, 403));
    rerender(<ApprovalsWorkbench destination={destination} />);
    await screen.findByRole("status", { name: "Requested approval unavailable" });
    await act(async () => { resolveFirst(response(authorizedPlan)); });
    expect(screen.queryByText("Execute: email.send")).toBeNull();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  });
  it("does not call an empty 200 response an approved decision", async () => {
    planQuery(); planFetch(async () => response(authorizedPlan));
    render(<ApprovalsWorkbench destination={destination} />);
    fireEvent.click(await screen.findByRole("button", { name: "Approve" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Approval was not confirmed");
    const card = within(screen.getByText("Execute: email.send").closest("div.rounded-xl") as HTMLElement);
    expect(card.getByText("Pending")).toBeTruthy();
    expect(card.queryByText("Approved")).toBeNull();
  });
});
