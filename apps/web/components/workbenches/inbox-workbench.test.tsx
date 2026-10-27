// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const inboxState = {
  items: [] as Array<Record<string, unknown>>,
  unavailableSources: undefined as Array<"email" | "signals"> | undefined,
  isLoading: false,
  error: undefined as unknown,
};

vi.mock("@/lib/spine-network/hooks", () => ({
  useInboxList: () => ({
    data: { items: inboxState.items, total: inboxState.items.length, unavailableSources: inboxState.unavailableSources },
    isLoading: inboxState.isLoading,
    error: inboxState.error,
    mutate: async () => undefined,
  }),
}));

import { InboxWorkbench } from "./inbox-workbench";

const destination = { id: "inbox", label: "Inbox", href: "/workspace/inbox", group: "my-work" } as never;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  inboxState.items = [];
  inboxState.isLoading = false;
  inboxState.error = undefined;
  inboxState.unavailableSources = undefined;
});

describe("InboxWorkbench", () => {
  it("renders an empty inbox without fixture customers", () => {
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getByRole("status").textContent).toContain("No inbox items");
    expect(document.body.textContent).not.toMatch(/Sarah Kimura|Bravo Industries|Acme Corp/);
  });

  it("says the inbox is unavailable when the read fails", () => {
    inboxState.error = new Error("mcp down");
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getByRole("status").textContent).toContain("Inbox is unavailable");
  });

  it("lists a mapped inbox row and does not invent a Twin summary", () => {
    inboxState.items = [
      {
        id: "msg-1",
        source: "email",
        sender: "Ada Lovelace",
        subject: "Renewal note",
        preview: "Please review the clause.",
        urgency: "high",
        read: false,
      },
    ];
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getAllByText("Ada Lovelace").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Renewal note").length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/Item from email|% confidence/);
  });

  it("shows partial-source failure alongside available items and offers retry", () => {
    inboxState.items = [{ id: "email-1", source: "email", subject: "Still available", preview: "Read me" }];
    inboxState.unavailableSources = ["signals"];
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getByRole("alert").textContent).toContain("signals items are unavailable");
    expect(screen.getByRole("button", { name: "Retry inbox" })).toBeTruthy();
    expect(screen.getAllByText("Still available").length).toBeGreaterThan(0);
  });

  it("keeps subjectless real mail visible without making up a customer inquiry", () => {
    inboxState.items = [{ id: "email-1", source: "email", subject: "", fullContent: "Actual body", preview: "Preview" }];
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getAllByText("No subject").length).toBeGreaterThan(0);
    expect(screen.getByText("Actual body")).toBeTruthy();
  });

  const intent = {
    capability_id: "crm.account.update",
    input: { accountId: "account_1", fields: { HealthScore: 0, Escalated: false } },
    expected_effects: [{ description: "Account fields updated", targetId: "account_1" }],
    work_id: "work_actual_1", entity_id: "account_1", connection_id: "connection_1", idempotency_key: "proposal_1",
  };
  const row = {
    id: "msg-2", source: "signal", sender: "Operations", subject: "Account follow-up", preview: "Review the account update.",
    twinContext: { proposedAction: "Update the account", summary: "", draftReply: "", confidence: 0 },
  };
  const prepared = (decision = "approval_required") => ({
    execution_plan: { id: "plan_1", capabilityId: intent.capability_id, normalizedInput: intent.input },
    governance_decision: { id: "decision_1", decision, executionPlanId: "plan_1" },
  });
  const terminal = { receipt_id: "rcpt_inbox_test_123", complete: true, reconciled: true, signature: "fixture-signature" };
  const approved = { approval_token: "fixture-approval-token", execution_plan_id: "plan_1", governance_decision_id: "decision_1" };
  function installAction(options: { decision?: string; approvalStatus?: number; approvalBody?: unknown; executeStatus?: number; executeBody?: unknown; verifyStatus?: number; verifyBody?: unknown } = {}, extraRows: Array<Record<string, unknown>> = []) {
    inboxState.items = [{ ...row, governance_prepare: intent }, ...extraRows];
    const network = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/prepare")) return Response.json(prepared(options.decision));
      if (url.endsWith("/approve")) return Response.json(options.approvalBody ?? approved, { status: options.approvalStatus ?? 200 });
      if (url.endsWith("/execute")) return Response.json(options.executeBody ?? terminal, { status: options.executeStatus ?? 200 });
      if (url.endsWith("/verify-receipt")) return Response.json(options.verifyBody ?? { receiptId: terminal.receipt_id, valid: true, cryptographicallyVerified: true, reconciled: true }, { status: options.verifyStatus ?? 200 });
      throw new Error(`Unexpected request: ${url}`);
    });
    vi.stubGlobal("fetch", network);
    render(<InboxWorkbench destination={destination} />);
    return network;
  }
  async function review() {
    fireEvent.click(screen.getByRole("button", { name: "Review action" }));
    return screen.findByRole("button", { name: /Approve and run|Run action/ });
  }
  function called(network: ReturnType<typeof installAction>, suffix: string) {
    return network.mock.calls.filter(([url]) => String(url).endsWith(suffix));
  }

  it("keeps a prose-only Twin suggestion read-only without inventing an executable action", () => {
    inboxState.items = [row];
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getByText("Update the account")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Review action|Review & Execute Action/ })).toBeNull();
    expect(network).not.toHaveBeenCalled();
  });

  it("prepares the actual structured inputs, obtains approval, then sends its token and verifies the outcome", async () => {
    const network = installAction();
    fireEvent.click(await review());
    expect(await screen.findByText("Action completed. Outcome verified.")).toBeTruthy();
    expect(network.mock.calls.map(([url]) => url)).toEqual([
      "/api/capability/prepare", "/api/capability/approve", "/api/capability/execute", "/api/capability/verify-receipt",
    ]);
    expect(JSON.parse(String(network.mock.calls[0][1]?.body))).toEqual(intent);
    expect(JSON.parse(String(network.mock.calls[1][1]?.body))).toMatchObject({ execution_plan_id: "plan_1", governance_decision_id: "decision_1" });
    expect(JSON.parse(String(network.mock.calls[2][1]?.body))).toEqual({ execution_plan_id: "plan_1", governance_decision_id: "decision_1", approval_token: "fixture-approval-token" });
    expect(JSON.parse(String(network.mock.calls[3][1]?.body))).toMatchObject({ receiptId: terminal.receipt_id, workId: intent.work_id });
  });

  it("keeps accepted HTTP 202 pending without verifying or claiming completion", async () => {
    const network = installAction({ executeStatus: 202, executeBody: { execution_id: "execution_1", state: "pending_reconciliation", complete: false, reconciled: false } });
    fireEvent.click(await review());
    expect(await screen.findByText("Submitted — awaiting confirmation.")).toBeTruthy();
    expect(called(network, "/verify-receipt")).toHaveLength(0);
    expect(screen.queryByText(/completed|certified|outcome verified/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /Approve and run|Run action/ })).toBeNull();
  });

  it.each([
    { approvalStatus: 403, approvalBody: { error: "approver_not_authorized" } },
    { approvalBody: { approval_token: "" } },
    { approvalBody: { ...approved, execution_plan_id: "different_plan" } },
  ])("never dispatches when approval is denied or malformed: %j", async (options) => {
    const network = installAction(options);
    fireEvent.click(await review());
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(called(network, "/execute")).toHaveLength(0);
  });

  it.each(["denied", "blocked", "unknown"])("does not offer execution for decision %s", async (decision) => {
    const network = installAction({ decision });
    fireEvent.click(screen.getByRole("button", { name: "Review action" }));
    if (decision === "unknown") await screen.findByRole("alert");
    else await screen.findByText(`This action is ${decision}. Nothing was submitted.`);
    expect(screen.queryByRole("button", { name: /Approve and run|Run action/ })).toBeNull();
    expect(called(network, "/execute")).toHaveLength(0);
  });

  it.each([
    { verifyStatus: 403, verifyBody: { error: "execution_not_reconciled" } },
    { verifyBody: { receiptId: terminal.receipt_id, valid: true, cryptographicallyVerified: false, reconciled: true } },
    { verifyBody: { receiptId: terminal.receipt_id, valid: true, cryptographicallyVerified: true, reconciled: false } },
    { verifyBody: { receiptId: "rcpt_different_123", valid: true, cryptographicallyVerified: true, reconciled: true } },
  ])("does not certify unverified or mismatched outcomes: %j", async (options) => {
    const network = installAction(options);
    fireEvent.click(await review());
    expect(await screen.findByText("Submitted — outcome not verified.")).toBeTruthy();
    expect(screen.queryByText("Action completed. Outcome verified.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Check verification" }));
    await waitFor(() => expect(called(network, "/verify-receipt")).toHaveLength(2));
    expect(called(network, "/execute")).toHaveLength(1);
  });

  it("does not duplicate approval or execution on a rapid second confirm", async () => {
    const network = installAction();
    const confirm = await review();
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    await screen.findByText("Action completed. Outcome verified.");
    expect(called(network, "/approve")).toHaveLength(1);
    expect(called(network, "/execute")).toHaveLength(1);
  });

  it("executes an allowed plan without requesting a new approval token", async () => {
    const network = installAction({ decision: "allowed" });
    fireEvent.click(await review());
    await screen.findByText("Action completed. Outcome verified.");
    expect(called(network, "/approve")).toHaveLength(0);
    expect(JSON.parse(String(called(network, "/execute")[0][1]?.body))).not.toHaveProperty("approval_token");
  });

  it("clears prepared action state when selecting another Inbox item", async () => {
    const network = installAction({}, [{ ...row, id: "msg-3", sender: "Another sender", subject: "Another item" }]);
    await review();
    fireEvent.click(screen.getByRole("button", { name: "Close review" }));
    fireEvent.click(screen.getByRole("button", { name: /Another sender/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: "Review action" })).toBeNull();
    expect(called(network, "/execute")).toHaveLength(0);
  });

// Insert inside the existing InboxWorkbench describe block in
// apps/web/components/workbenches/inbox-workbench.test.tsx.
// Uses the file's existing installAction, review, called, intent, row helpers.
// This proves stable key forwarding across remount. The separate actual
// D1/executeGoverned proof establishes provider deduplication across new plans.
it.each(["accepted", "response-lost"] as const)(
  "preserves the canonical proposal key after remounting a %s submission",
  async (firstResult) => {
    const network = installAction({}, [{
      ...row, id: "msg-3", sender: "Another sender", subject: "Another item",
    }]);
    let preparations = 0;
    let submissions = 0;
    network.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/prepare")) {
        preparations += 1;
        return Response.json({
          execution_plan: {
            id: `remount-plan-${preparations}`,
            capabilityId: intent.capability_id,
            normalizedInput: intent.input,
          },
          governance_decision: {
            id: `remount-decision-${preparations}`,
            decision: "approval_required",
            executionPlanId: `remount-plan-${preparations}`,
          },
        });
      }
      if (url.endsWith("/approve")) return Response.json({
        approval_token: `fixture-approval-${preparations}`,
        execution_plan_id: `remount-plan-${preparations}`,
        governance_decision_id: `remount-decision-${preparations}`,
      });
      if (url.endsWith("/execute")) {
        submissions += 1;
        if (submissions === 1) {
          if (firstResult === "response-lost") {
            throw new Error("Network interrupted after submission");
          }
          return Response.json({
            execution_id: "execution-first-attempt",
            state: "pending_reconciliation", complete: false, reconciled: false,
          }, { status: 202 });
        }
        // Current BFF maps a downstream duplicate/refusal to502. The fixture
        // does not claim an actual provider operation; the separate SQLite
        // proof verifies that a new plan with the same key cannot redispatch.
        return Response.json({ error: "hermes_execution_failed" }, { status: 502 });
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    fireEvent.click(await review());
    if (firstResult === "accepted") {
      await screen.findByText("Submitted — awaiting confirmation.");
    } else {
      await screen.findByText("Network interrupted after submission");
    }
    expect(called(network, "/execute")).toHaveLength(1);
    expect(called(network, "/verify-receipt")).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Close review" }));
    fireEvent.click(screen.getByRole("button", { name: /Another sender/ }));
    fireEvent.click(screen.getByRole("button", { name: /Operations/ }));
    fireEvent.click(await review());
    await screen.findByText("hermes_execution_failed");

    const preparedBodies = called(network, "/prepare").map(([, init]) => JSON.parse(String(init?.body)));
    expect(preparedBodies).toHaveLength(2);
    expect(preparedBodies[0]).toEqual(intent);
    expect(preparedBodies[1]).toEqual(intent);
    expect(preparedBodies.map(body => body.idempotency_key)).toEqual([
      intent.idempotency_key, intent.idempotency_key,
    ]);
    const executeBodies = called(network, "/execute").map(([, init]) => JSON.parse(String(init?.body)));
    expect(executeBodies.map(body => body.execution_plan_id)).toEqual([
      "remount-plan-1", "remount-plan-2",
    ]);
    expect(executeBodies.map(body => body.approval_token)).toEqual([
      "fixture-approval-1", "fixture-approval-2",
    ]);
    expect(called(network, "/verify-receipt")).toHaveLength(0);
    expect(screen.queryByText("Action completed. Outcome verified.")).toBeNull();
  }
);

});
