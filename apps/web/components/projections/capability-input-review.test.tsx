// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CapabilityInputReview } from "./capability-input-review";
import { WORKBENCH_CAPABILITY_SCHEMAS } from "@/lib/workbench/governed-capability-flow";
const mocks = vi.hoisted(() => ({ api: vi.fn(), prepared: vi.fn(), close: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiFetch: mocks.api }));
const context = {
  contextId: "context-authorized",
  route: "/work/sales/accounts",
  viewId: "accounts",
  entityId: "account-7",
  entityType: "account",
  entityName: "Authorized customer",
};
const capability = {
  id: "salesforce.account.update",
  title: "Update account",
  description: "",
  provider: "salesforce",
  category: "crm",
  risk: "high",
  requiresApproval: true,
  inputFields: WORKBENCH_CAPABILITY_SCHEMAS["salesforce.account.update"],
};
const manifest = { capabilities: [capability], activeContext: context };
const plan = {
  id: "plan-7",
  status: "pending_approval",
  capabilityId: capability.id,
  title: capability.title,
  provider: capability.provider,
  risk: capability.risk,
  context,
  review: { industry: "Renewal" },
};
const preparedResponse = { status: "pending_approval", plan };
function mount(id = capability.id) {
  return render(
    <CapabilityInputReview
      capabilityId={id}
      label="Update account"
      expectedViewId="accounts"
      expectedEntityId="account-7"
      onClose={mocks.close}
      onPrepared={mocks.prepared}
    />
  );
}
const invocations = () => mocks.api.mock.calls.filter(([path]) => path.endsWith("/invoke"));
async function fillAndReview() {
  await userEvent.type(await screen.findByLabelText("Industry"), "Renewal");
  await userEvent.click(screen.getByRole("button", { name: "Review changes" }));
  expect(within(screen.getByRole("dialog")).getByText("Renewal")).toBeTruthy();
}
beforeEach(() => {
  mocks.api.mockImplementation(async (path: string) =>
    path.endsWith("/resolve") ? manifest : preparedResponse
  );
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("Capability input and review", () => {
  it("loads authorized fields and target without inventing mutation values, and cancel does not propose", async () => {
    mount();
    const industry = (await screen.findByLabelText("Industry")) as HTMLInputElement;
    expect(industry.value).toBe("");
    expect((screen.getByLabelText("Account name") as HTMLInputElement).value).toBe("");
    expect(screen.getByText("Authorized customer")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(mocks.close).toHaveBeenCalledOnce();
    expect(invocations()).toHaveLength(0);
  });
  it("rejects empty and whitespace-only mutations before any proposal", async () => {
    mount();
    await userEvent.type(await screen.findByLabelText("Industry"), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Review changes" }));
    expect(screen.getByRole("alert").textContent).toMatch(/at least one value/);
    expect(invocations()).toHaveLength(0);
  });
  it("reviews only user-entered values and exposes only a matching pending server plan", async () => {
    mount("crm.account.update");
    await fillAndReview();
    expect(invocations()).toHaveLength(0);
    expect(screen.getByLabelText("Proposed values").textContent).toBe("IndustryRenewal");
    await userEvent.dblClick(screen.getByRole("button", { name: "Propose execution" }));
    expect(invocations()).toHaveLength(1);
    expect(invocations()[0]).toEqual([
      "/api/v1/workbench/capabilities/salesforce.account.update/invoke",
      expect.objectContaining({ body: { input: { industry: "Renewal" } } }),
    ]);
    expect(mocks.prepared).toHaveBeenCalledWith(plan);
    expect(mocks.api.mock.calls.some(([path]) => path.endsWith("/approve"))).toBe(false);
  });
  it("keeps edits explicit when returning from review", async () => {
    mount();
    await fillAndReview();
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    await userEvent.clear(screen.getByLabelText("Industry"));
    await userEvent.type(screen.getByLabelText("Industry"), "Services");
    await userEvent.click(screen.getByRole("button", { name: "Review changes" }));
    expect(screen.getByLabelText("Proposed values").textContent).toBe("IndustryServices");
    expect(invocations()).toHaveLength(0);
  });
  it("does not propose when the server target changes during review", async () => {
    mount();
    await fillAndReview();
    mocks.api.mockResolvedValueOnce({
      ...manifest,
      activeContext: { ...context, entityId: "different-account" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Propose execution" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/context has changed/);
    expect(invocations()).toHaveLength(0);
  });
  it.each([
    { review: { industry: "Different" } },
    { context: { ...context, entityId: "different-account" } },
    { capabilityId: "gmail.message.send" },
    { status: "approved" },
  ])("withholds approval for a mismatching returned plan %j", async (changed) => {
    mount();
    await fillAndReview();
    mocks.api.mockImplementation(async (path: string) =>
      path.endsWith("/resolve") ? manifest : { ...preparedResponse, plan: { ...plan, ...changed } }
    );
    await userEvent.click(screen.getByRole("button", { name: "Propose execution" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/does not match/);
    expect(mocks.prepared).not.toHaveBeenCalled();
  });
  it("keeps an unavailable contract unavailable instead of submitting metadata", async () => {
    mocks.api.mockResolvedValue({ capabilities: [], activeContext: context });
    mount("unknown.action");
    expect((await screen.findByRole("alert")).textContent).toMatch(/input form is unavailable/);
    expect(screen.queryByRole("button", { name: "Review changes" })).toBeNull();
    expect(invocations()).toHaveLength(0);
  });
  it("requires explicit required fields and never selects a first option", async () => {
    mocks.api.mockResolvedValue({
      capabilities: [
        {
          ...capability,
          id: "jira.issue.create",
          inputFields: WORKBENCH_CAPABILITY_SCHEMAS["jira.issue.create"],
        },
      ],
      activeContext: context,
    });
    mount("jira.issue.create");
    await userEvent.type(await screen.findByLabelText("Project key *"), "WORK");
    await userEvent.type(screen.getByLabelText("Summary *"), "A real task");
    expect((screen.getByLabelText("Issue type *") as HTMLSelectElement).value).toBe("");
    await userEvent.click(screen.getByRole("button", { name: "Review changes" }));
    expect(screen.getByRole("alert").textContent).toBe("Issue type is required.");
    expect(invocations()).toHaveLength(0);
  });
  it("rejects a missing recipient using the shared email capability contract", async () => {
    mocks.api.mockResolvedValue({
      capabilities: [
        {
          ...capability,
          id: "gmail.message.send",
          inputFields: WORKBENCH_CAPABILITY_SCHEMAS["gmail.message.send"],
        },
      ],
      activeContext: context,
    });
    mount("gmail.message.send");
    await userEvent.type(await screen.findByLabelText("Recipients *"), "not-an-email");
    await userEvent.type(screen.getByLabelText("Subject *"), "Follow up");
    await userEvent.type(screen.getByLabelText("Message *"), "Hello");
    await userEvent.click(screen.getByRole("button", { name: "Review changes" }));
    expect(screen.getByRole("alert").textContent).toMatch(/valid recipient/);
    expect(invocations()).toHaveLength(0);
  });
  it("shows provider preparation failure without creating an approvable plan", async () => {
    mount();
    await fillAndReview();
    mocks.api.mockImplementation(async (path: string) => {
      if (path.endsWith("/resolve")) return manifest;
      throw new Error("Connected provider is unavailable.");
    });
    await userEvent.click(screen.getByRole("button", { name: "Propose execution" }));
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Connected provider is unavailable."
    );
    expect(mocks.prepared).not.toHaveBeenCalled();
  });
  it("does not add an unchosen optional select value to the review", async () => {
    mocks.api.mockResolvedValue({
      capabilities: [
        {
          ...capability,
          id: "task.create",
          inputFields: [
            { name: "summary", label: "Summary", type: "text", required: true },
            { name: "priority", label: "Priority", type: "select", options: ["High", "Normal"] },
          ],
        },
      ],
      activeContext: context,
    });
    mount("task.create");
    await userEvent.type(await screen.findByLabelText("Summary *"), "User task");
    await userEvent.click(screen.getByRole("button", { name: "Review changes" }));
    expect(screen.getByLabelText("Proposed values").textContent).toBe("SummaryUser task");
  });
  it("does not invoke a revoked capability after the input review", async () => {
    mount();
    await fillAndReview();
    mocks.api.mockResolvedValueOnce({ capabilities: [], activeContext: context });
    await userEvent.click(screen.getByRole("button", { name: "Propose execution" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/unavailable/);
    expect(invocations()).toHaveLength(0);
  });
});
