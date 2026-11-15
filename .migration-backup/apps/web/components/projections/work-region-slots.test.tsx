// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@spineworkspace/workbench-config";

import { WorkRegionSlots } from "./work-region-slots";
import { parseActiveContextBundle } from "@/lib/projection-runtime-contract";

const documentSurface = vi.hoisted(() => ({ current: null as any }));
const apiFetch = vi.fn();
const routerRefresh = vi.fn();
const routerReplace = vi.fn();
const location = vi.hoisted(() => ({ query: "", path: "/work/domains/sales/pipeline" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: routerRefresh, replace: routerReplace }),
  usePathname: () => location.path,
  useSearchParams: () => new URLSearchParams(location.query),
}));

vi.mock("@/components/projections/domain-view-shell", () => ({
  DomainViewShell: () => <div data-testid="domain-view-shell">Views body</div>,
}));
vi.mock("@/components/l1/domain-view-runtime-registry", () => ({
  getRuntimeDomainView: (domainId: string, viewId: string) =>
    (domainId === "content" && viewId === "articles") || (domainId === "account-success" && viewId === "dashboard")
      ? () => <div data-testid="mock-l1-articles">L1 Articles</div>
      : undefined,
}));
vi.mock("@/components/canvas/interactive-canvas-surface", () => ({
  InteractiveCanvasSurface: () => <div data-testid="canvas-surface" />,
}));
vi.mock("@/components/projections/canvas-surface", () => ({ CanvasSurface: (props: any) => { documentSurface.current = props; return <div data-testid="routed-canvas-document" data-mode={props.defaultMode} data-selection={props.selected?.id} data-records={props.records.map((record: any) => record.id).join(",")} data-scope={JSON.stringify(props.storageScope)} />; } }));
vi.mock("@/components/projections/twin-projection-surface", () => ({ TwinProjectionSurface: () => <div data-testid="current-twin-runtime" /> }));
const salesPipelineCanvas = [{ id: "board", type: "table" as const, title: "Deal board" }];
vi.mock("@/lib/api-client", () => ({
  ApiError: class ApiError extends Error {
    status: number;
    constructor(message: string, status = 500) {
      super(message);
      this.status = status;
    }
  },
  apiFetch: (...args: unknown[]) => apiFetch(...args),
}));

const pendingResponse = (plans: any[] = []) => ({
  scope: { tenantId: "t1", workspaceId: "w1", principalId: "p1" },
  activeContext: { viewId: "pipeline" }, plans, truncated: false,
});
beforeEach(() => { apiFetch.mockImplementation(async (path) => path.startsWith("/api/v1/workbench/capability-plans?") ? pendingResponse() : undefined); });

afterEach(() => {
  cleanup();
  apiFetch.mockReset(); routerReplace.mockClear(); location.query = "";
});

const view: ResolvedWorkView = {
  id: "pipeline",
  label: "Pipeline",
  path: "pipeline",
  kind: "board",
  entity: "deal",
  description: "Pipeline",
};

function baseProfile(): ResolvedProjectionProfile {
  return {
    status: "configured",
    projectionId: "sales",
    selectedView: view,
    dimensions: {
      tenantId: "t1",
      workspaceId: "w1",
      principalId: "p1",
      hostname: "sales.spineworkspace.com",
      roleIds: ["sales"],
      departmentIds: ["sales"],
      industryId: null,
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "pol-1",
    },
    navigation: { common: [], work: [], ecosystem: [], platform: [] },
    fieldVisibility: [],
    contextLimits: {
      maxEntities: 100,
      maxRelationships: 500,
      relationshipDepth: 2,
      maxFields: 50,
      maxContextBytes: 131_072,
    },
    capabilities: [],
    skills: [],
    agents: [],
    workflows: [],
    pipelines: [],
    interactionPolicy: {
      twinState: "silent",
      placement: "contextual",
      globalSticky: false,
      controls: [],
    },
  };
}

const payload = {
  workbench: {
    workspace_id: "w1",
    tenant_id: "t1",
    projection_id: "sales",
    profile: baseProfile(),
    entities: {},
    relationships: [],
    timeline: [],
    signals: [],
    capabilities: [],
    governance: [],
    actions: [],
    twinContext: { recent_proposals: [] },
  },
  metadata: { source_tenants: ["t1"] },
} as any;

function payloadFor(profile: ResolvedProjectionProfile, selected: ResolvedWorkView) {
  const aligned = { ...profile, status: "configured" as const, selectedView: selected };
  return {
    ...payload,
    metadata: { source_tenants: [profile.dimensions.tenantId] },
    workbench: {
      ...payload.workbench,
      tenant_id: profile.dimensions.tenantId,
      workspace_id: profile.dimensions.workspaceId,
      projection_id: profile.projectionId,
      profile: aligned,
    },
  };
}

describe("Recovered canonical Workbench modes", () => {
  function mount(profile = baseProfile(), selected = view, extra: Record<string, unknown> = {}) {
    const aligned = payloadFor(profile, selected);
    return render(<WorkRegionSlots authorityKey="verified" profile={profile} view={selected} authorizedPayload={aligned} activeContext={null} activeContextState="not_requested" {...extra} />);
  }
  it("exposes exactly eight primary modes and keeps tools outside the primary mode bar", async () => {
    mount();
    expect(screen.getByRole("tablist", { name: "Workbench modes" })).toBeTruthy();
    expect(screen.getAllByRole("tab").map(tab => tab.textContent?.split(" —")[0])).toEqual(["Workbench", "Table", "Canvas", "Documents", "Graph", "Analytics", "Automations", "Twin"]);
    expect(screen.queryByRole("button", { name: "Library" })).toBeNull();
    expect(screen.queryByTestId("domain-view-shell")).toBeNull();
    await userEvent.click(screen.getByText("Memory, skills and context"));
    expect(screen.getByRole("region", { name: "Memory" })).toBeTruthy();
    expect(screen.getByText("Team history")).toBeTruthy();
    expect(screen.getByText("Work continuity")).toBeTruthy();
  });
  it("renders the registered Customer Success dashboard at full width without the forced paired Canvas", () => {
    const profile = baseProfile(); profile.projectionId = "account-success";
    const selected = { ...view, id: "dashboard", path: "dashboard", kind: "dashboard" as const, entity: "account" };
    profile.selectedView = selected;
    mount(profile, selected);
    expect(screen.getByTestId("l1-domain-view")).toBeTruthy();
    expect(screen.getByTestId("mock-l1-articles")).toBeTruthy();
    expect(screen.queryByTestId("account-success-work")).toBeNull();
    expect(screen.queryByTestId("canvas-surface")).toBeNull();
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  });
  it("preserves scoped entity, Work and specialist context when switching modes", async () => {
    location.query = "scope=team&team=team-1&entity=account-1&workId=work-1&projection=salesops&filter=a&filter=b";
    mount();
    await userEvent.click(screen.getByRole("tab", { name: "Table", exact: true }));
    const destination = routerReplace.mock.calls.at(-1)![0];
    const params = new URL(destination, "https://product.invalid").searchParams;
    expect(params.get("mode")).toBe("table"); expect(params.get("entity")).toBe("account-1"); expect(params.get("workId")).toBe("work-1"); expect(params.get("team")).toBe("team-1"); expect(params.getAll("filter")).toEqual(["a", "b"]);
    await waitFor(() => expect(screen.getByTestId("routed-canvas-document").getAttribute("data-mode")).toBe("database"));
  });
  it.each([["documents", "document"], ["table", "database"], ["graph", "graph"]])("opens %s directly with the same authorized records and selected entity", async (mode, expected) => {
    location.query = `mode=${mode}&entity=account-1&workId=work-1`;
    const profile = baseProfile();
    const authorizedPayload = payloadFor(profile, view);
    authorizedPayload.workbench.entities = { account: [{ id: "account-1", name: "Authorized account", entity_type: "account", metadata: {}, tenant_id: "t1", created_at: "", updated_at: "" }] };
    mount(profile, view, { authorizedPayload });
    const doc = await screen.findByTestId("routed-canvas-document");
    expect(doc.getAttribute("data-mode")).toBe(expected); expect(doc.getAttribute("data-selection")).toBe("account-1"); expect(doc.getAttribute("data-records")).toBe("account-1");
    expect(JSON.parse(doc.getAttribute("data-scope")!)).toMatchObject({ tenantId: "t1", workspaceId: "w1", principalId: "p1", viewId: "pipeline", entityId: "account-1" });
  });
  it("renders actual spatial Canvas nodes from the authorized payload", async () => {
    location.query = "mode=canvas";
    const profile = baseProfile(), authorizedPayload = payloadFor(profile, view);
    authorizedPayload.workbench.entities = { deal: [{ id: "deal-1", name: "Authorized deal", entity_type: "deal", metadata: {} }] };
    mount(profile, view, { authorizedPayload, canvasBlocks: salesPipelineCanvas });
    expect(screen.getByTestId("canvas-node-count").textContent).toBe("1 authorized entities");
    expect(await screen.findByTestId("canvas-surface")).toBeTruthy();
  });
  it("keeps readable relationship neighbors of other types in Graph", async () => {
    location.query = "mode=graph&entity=account-1";
    const profile = baseProfile(), selected = { ...view, entity: "account" };
    const authorizedPayload = payloadFor(profile, selected);
    authorizedPayload.workbench.entities = {
      account: [{ id: "account-1", name: "Account", entity_type: "account", metadata: {} }],
      task: [{ id: "task-1", name: "Review evidence", entity_type: "task", metadata: {} }],
    };
    authorizedPayload.workbench.relationships = [{ source_entity_id: "account-1", target_entity_id: "task-1" }];
    mount(profile, selected, { authorizedPayload });
    await screen.findByTestId("routed-canvas-document");
    expect(documentSurface.current.authorizedGraphNodes.map((node: any) => node.id)).toEqual(["account-1", "task-1"]);
    expect(documentSurface.current.authorizedGraphNodes[0].connections).toEqual(["task-1"]);
  });
  it("keeps the block library outside the primary mode bar without an extraneous Library button", () => {
    mount();
    expect(screen.queryByRole("button", { name: "Library" })).toBeNull();
    expect(screen.getAllByRole("tab")).toHaveLength(8);
  });
  it("distinguishes unsupported analytics from an empty supported record view", async () => {
    location.query = "mode=analytics"; mount();
    expect(screen.getByRole("status").textContent).toContain("Analytics unavailable");
    expect(screen.queryByTestId("l1-domain-view")).toBeNull();
  });
  it.each([undefined, null])("keeps Documents available when valid context has no business alignment (%s)", async (businessContext) => {
    const activeContext = parseActiveContextBundle({
      contextId: "context-no-kpis", tenantId: "t1",
      principal: { principalId: "p1", workspaceId: "w1", sessionId: "s1", roles: ["sales"], permissions: [] },
      projection: { projectionId: "sales", viewId: "pipeline" },
      selection: { entityId: "deal-1", entityType: "deal", fields: {} },
      entityContext: {}, entity360: null, formation: {},
      knowledge: { items: [] },
      memory: { user: [], work: [], session: [], entity: [], organization: [] },
      evidence: { items: [] }, capabilities: [], policy: {},
      freshness: { status: "unknown", sources: [] },
      uncertainty: { items: [], unresolvedLinkCount: 0 },
      returnState: { route: "/workspace/work/sales/pipeline", projectionId: "sales" },
      expiresAt: "2026-10-28T00:00:00.000Z", businessContext,
    });
    expect(activeContext).not.toBeNull();
    location.query = "mode=documents";
    mount(baseProfile(), view, { activeContext, activeContextState: "available" });
    await screen.findByTestId("routed-canvas-document");
    expect(documentSurface.current.initialBlocks.some((block: { type: string }) => block.type === "kpi_strip")).toBe(false);
    expect(screen.getAllByRole("tab")).toHaveLength(8);
    await userEvent.click(screen.getByRole("tab", { name: /Analytics/ }));
    expect(screen.getByRole("heading", { name: "Analytics unavailable" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Key indicators" })).toBeNull();
  });

  it("denies mismatched tenant payloads before rendering any mode content", () => {
    const profile = baseProfile(), authorizedPayload = payloadFor(profile, view);
    authorizedPayload.workbench.tenant_id = "other-tenant";
    mount(profile, view, { authorizedPayload });
    expect(screen.getByRole("status", { name: "Authorized projection unavailable" })).toBeTruthy();
    expect(screen.queryByRole("tablist")).toBeNull();
  });
  it.each(["projection", "tenant", "workspace", "principal", "policy"])("rejects an internally valid payload for another %s", (dimension) => {
    const profile = baseProfile(), other = baseProfile();
    if (dimension === "projection") other.projectionId = "finance";
    else if (dimension === "tenant") other.dimensions.tenantId = "other";
    else if (dimension === "workspace") other.dimensions.workspaceId = "other";
    else if (dimension === "principal") other.dimensions.principalId = "other";
    else other.dimensions.policySnapshotId = "other";
    mount(profile, view, { authorizedPayload: payloadFor(other, view) });
    expect(screen.getByRole("status", { name: "Authorized projection unavailable" })).toBeTruthy();
    expect(screen.queryByRole("tablist")).toBeNull();
  });
  it("rejects a Twin result from another workbench", () => {
    location.query = "mode=twin";
    const profile = baseProfile(), other = { ...baseProfile(), projectionId: "finance" };
    mount(profile, view, { readyResult: { status: "ready", authorityKey: "verified", profile: other, view, payload: payloadFor(other, view) } });
    expect(screen.queryByTestId("current-twin-runtime")).toBeNull();
    expect(screen.getByRole("status", { name: "Authorized projection unavailable" })).toBeTruthy();
  });
  it.each(["acknowledged", "unavailable"])("keeps %s approval pending without permitting another proposal", async (outcome) => {
    const profile = baseProfile(); profile.workflows = [{ id: "forecast", label: "Forecast", description: "Forecast proposal", capabilityRef: "sales.forecast", execution: { kind: "descriptor" } }];
    location.query = "mode=automations";
    const activeContext = { contextId: "ctx-forecast", viewId: "pipeline" };
    apiFetch.mockImplementation(async (path) => path.startsWith("/api/v1/workbench/capability-plans?") ? pendingResponse() : path.endsWith("/resolve") ? {
      activeContext, capabilities: [{ id: "sales.forecast", title: "Forecast", category: "sales", inputFields: [{ name: "period", label: "Period", type: "text", required: true }] }],
    } : { status: "pending_approval", plan: { id: "plan-1", status: "pending_approval", capabilityId: "sales.forecast", context: activeContext, review: { period: "This quarter" } } });
    mount(profile);
    await waitFor(() => expect(screen.getByRole("button", { name: "Propose execution" }).hasAttribute("disabled")).toBe(false));
    await userEvent.click(screen.getByRole("button", { name: "Propose execution" }));
    await userEvent.type(await screen.findByLabelText("Period *"), "This quarter");
    await userEvent.click(screen.getByRole("button", { name: "Review changes" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Propose execution" }));
    await screen.findByText("Forecast proposed — pending approval");
    expect(apiFetch).toHaveBeenCalledWith("/api/v1/workbench/capabilities/sales.forecast/invoke", expect.objectContaining({ method: "POST" }));
    apiFetch.mockImplementation(async () => pendingResponse([{ id: "plan-1", status: "verification_pending", capabilityId: "sales.forecast", context: activeContext, review: { period: "This quarter" }, canApprove: false }]));
    if (outcome === "acknowledged") apiFetch.mockResolvedValueOnce({ status: "accepted", acknowledged: true, reconciled: false });
    else apiFetch.mockRejectedValueOnce(new Error("Approval response lost"));
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    await screen.findByText(outcome === "acknowledged" ? /acknowledged — verification pending/ : /Could not approve Forecast/);
    expect(screen.queryByText(/executed and reconciled/)).toBeNull();
    const pending = await screen.findByRole("button", { name: "Verification pending" });
    expect(pending.hasAttribute("disabled")).toBe(true);
    await userEvent.click(pending);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(apiFetch.mock.calls.filter(([path]) => path.endsWith("/invoke"))).toHaveLength(1);
  });
  it("reloads persisted reviews without proposing or approving another action", async () => {
    const profile = baseProfile(); profile.workflows = [{ id: "forecast", label: "Forecast", description: "Forecast proposal", capabilityRef: "sales.forecast", execution: { kind: "descriptor" } }];
    const plan = { id: "saved-plan", status: "pending_approval", capabilityId: "sales.forecast", context: { viewId: "pipeline" }, review: { period: "Saved quarter" }, expiresAt: new Date(Date.now() + 60000).toISOString(), canApprove: true };
    apiFetch.mockResolvedValue(pendingResponse([plan]));
    location.query = "mode=automations";
    const first = mount(profile);
    await screen.findByText("Saved quarter");
    expect(screen.getByRole("button", { name: "Proposed" }).hasAttribute("disabled")).toBe(true);
    first.unmount();
    mount(profile);
    await screen.findByText("Saved quarter");
    expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();
    expect(apiFetch.mock.calls).toHaveLength(2);
    expect(apiFetch.mock.calls.every(([path, options]) => path.includes("capability-plans?") && options.method === "GET")).toBe(true);
  });
  it("keeps an uncertain submitted action blocked after reload", async () => {
    const profile = baseProfile(); profile.workflows = [{ id: "forecast", label: "Forecast", description: "Forecast proposal", capabilityRef: "sales.forecast", execution: { kind: "descriptor" } }];
    apiFetch.mockResolvedValue(pendingResponse([{ id: "submitted-plan", status: "verification_pending", capabilityId: "sales.forecast", context: { viewId: "pipeline" }, review: { period: "Saved quarter" }, expiresAt: "2000-01-01T00:00:00Z", canApprove: false }]));
    location.query = "mode=automations"; mount(profile);
    await screen.findByText("This action was submitted. Verification is still pending.");
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(screen.getByRole("button", { name: "Verification pending" }).hasAttribute("disabled")).toBe(true);
  });
  it("removes review data and withholds new proposals when membership is revoked on return", async () => {
    const profile = baseProfile(); profile.workflows = [{ id: "forecast", label: "Forecast", description: "Forecast proposal", capabilityRef: "sales.forecast", execution: { kind: "descriptor" } }];
    apiFetch.mockResolvedValue(pendingResponse([{ id: "saved-plan", status: "pending_approval", capabilityId: "sales.forecast", context: { viewId: "pipeline" }, review: { period: "Private quarter" }, expiresAt: new Date(Date.now() + 60000).toISOString(), canApprove: true }]));
    location.query = "mode=automations"; mount(profile);
    await screen.findByText("Private quarter");
    apiFetch.mockRejectedValue(new Error("membership revoked"));
    window.dispatchEvent(new Event("focus"));
    await screen.findByText("Saved actions could not be checked. Retry before proposing an action.");
    expect(screen.queryByText("Private quarter")).toBeNull();
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(screen.getByRole("button", { name: "Propose execution" }).hasAttribute("disabled")).toBe(true);
  });
  it("binds document proposals to exact authorized actions without approving or accepting forged blocks", async () => {
    location.query = "mode=documents&entity=account-1";
    const profile = baseProfile(), authorizedPayload = payloadFor(profile, view);
    authorizedPayload.workbench.entities = { account: [{ id: "account-1", name: "Authorized account", entity_type: "account", metadata: {} }] };
    authorizedPayload.workbench.capabilities = [{ id: "crm.account.update", status: "active" }];
    authorizedPayload.workbench.actions = [{ id: "update-account", label: "Prepare account update", capability_id: "crm.account.update", parameters: [], owner: { entity_id: "account-1", entity_type: "account" } }];
    mount(profile, view, { authorizedPayload });
    await screen.findByTestId("routed-canvas-document");
    const block = documentSurface.current.initialBlocks.find((item: any) => item.type === "action_button");
    apiFetch.mockResolvedValueOnce({ status: "pending_approval", plan: { id: "pending-plan" } });
    await expect(documentSurface.current.onProposeAction(block)).resolves.toMatchObject({ status: "pending_approval" });
    expect(apiFetch).toHaveBeenCalledTimes(1);
    expect(apiFetch).toHaveBeenCalledWith("/api/v1/workbench/capabilities/crm.account.update/invoke", expect.objectContaining({ body: { input: expect.objectContaining({ actionId: "update-account", entityId: "account-1", viewId: "pipeline" }) } }));
    await expect(documentSurface.current.onProposeAction({ ...block, properties: { ...block.properties, capabilityId: "other" } })).rejects.toThrow("unavailable");
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });
  it("reuses the current contextual Twin runtime", () => {
    const profile = baseProfile(), authorizedPayload = payloadFor(profile, view);
    location.query = "mode=twin";
    mount(profile, view, { readyResult: { status: "ready", profile, view, payload: authorizedPayload, activeContext: null, activeContextState: "not_requested", authorityKey: "verified" } });
    expect(screen.getByTestId("current-twin-runtime")).toBeTruthy();
  });
  it("keeps My Work ready content inside the sole mode host without a second dashboard", () => {
    mount(baseProfile(), view, { workbenchContent: <p>Assigned My Work</p> });
    expect(screen.getByText("Assigned My Work")).toBeTruthy();
    expect(screen.getAllByTestId("work-region-slots")).toHaveLength(1);
    expect(screen.queryByTestId("l1-domain-view")).toBeNull();
  });
  it.each(["entity", "capability"])("closes stale input review when the selected %s changes", async (change) => {
    const profile = baseProfile();
    profile.skills = [{ id: "update", label: "Update account", description: "", capabilityRef: "salesforce.account.update", execution: { kind: "descriptor" } }];
    const authorizedPayload = payloadFor(profile, view);
    authorizedPayload.workbench.entities = { account: [
      { id: "account-1", name: "First account", entity_type: "account", metadata: {} },
      { id: "account-2", name: "Second account", entity_type: "account", metadata: {} },
    ] };
    location.query = "entity=account-1";
    apiFetch.mockImplementation(async (path) => path.startsWith("/api/v1/workbench/capability-plans?") ? {
      ...pendingResponse(), activeContext: { viewId: "pipeline", entityId: "account-1" },
    } : { activeContext: { contextId: "ctx-1", viewId: "pipeline", entityId: "account-1" }, capabilities: [{
      id: "salesforce.account.update", title: "Update account", category: "crm", inputFields: [{ name: "industry", label: "Industry", type: "text" }],
    }] });
    const rendered = mount(profile, view, { authorizedPayload });
    await userEvent.click(screen.getByText("Memory, skills and context"));
    await waitFor(() => expect(screen.getByRole("button", { name: "Propose execution" }).hasAttribute("disabled")).toBe(false));
    await userEvent.click(screen.getByRole("button", { name: "Propose execution" }));
    await userEvent.type(await screen.findByLabelText("Industry"), "Old draft");
    if (change === "entity") location.query = "entity=account-2";
    else profile.skills[0].capabilityRef = "gmail.message.send";
    rendered.rerender(<WorkRegionSlots authorityKey="verified" profile={profile} view={view} authorizedPayload={authorizedPayload} activeContext={null} activeContextState="not_requested" />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(apiFetch.mock.calls.some(([path]) => path.endsWith("/invoke"))).toBe(false);
  });

  it.each([true, false])("requires confirmed cancellation before clearing persisted review (confirmed=%s)", async (confirmed) => {
    const profile = baseProfile(); profile.workflows = [{ id: "forecast", label: "Forecast", description: "Forecast proposal", capabilityRef: "sales.forecast", execution: { kind: "descriptor" } }];
    const plan = { id: "saved-plan", status: "pending_approval", capabilityId: "sales.forecast", context: { viewId: "pipeline" }, review: { period: "Saved quarter" }, expiresAt: new Date(Date.now()+60000).toISOString(), canApprove: false, canCancel: true };
    let cancelled = false;
    apiFetch.mockImplementation(async (path) => {
      if (path.endsWith("/cancel")) {
        if (!confirmed) throw new Error("response lost");
        cancelled = true; return { status: "cancelled", planId: "saved-plan" };
      }
      return pendingResponse(cancelled ? [] : [plan]);
    });
    location.query = "mode=automations"; mount(profile);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel pending action" }));
    if (confirmed) {
      await waitFor(() => expect(screen.getByRole("button", { name: "Propose execution" }).hasAttribute("disabled")).toBe(false));
      expect(screen.queryByText("Saved quarter")).toBeNull();
    } else {
      await screen.findByText("Saved quarter");
      expect((await screen.findByRole("alert")).textContent).toContain("Cancellation was not confirmed");
      expect((await screen.findByRole("button", { name: "Review pending action" })).hasAttribute("disabled")).toBe(true);
    }
    expect(apiFetch.mock.calls.filter(([path]) => path.endsWith("/cancel"))).toHaveLength(1);
    expect(apiFetch.mock.calls.filter(([path]) => path.endsWith("/invoke") || path.endsWith("/approve"))).toHaveLength(0);
  });

  it("consolidates failed saved-action checks without enabling proposals", async () => {
    const profile = baseProfile();
    profile.skills = ["one", "two", "three"].map(id => ({ id, label: id, description: "Skill", capabilityRef: `sales.${id}`, execution: { kind: "descriptor" as const } }));
    profile.agents = ["four", "five", "six"].map(id => ({ id, label: id, description: "Agent", capabilityRef: `sales.${id}`, execution: { kind: "descriptor" as const } }));
    apiFetch.mockRejectedValue(new Error("Connection unavailable"));
    mount(profile);
    await screen.findByText("Saved actions could not be checked. Retry before proposing an action.");
    expect(screen.getAllByText("Saved actions could not be checked. Retry before proposing an action.")).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "Check again", hidden: true })).toHaveLength(1);
    for (const button of screen.getAllByRole("button", { name: "Propose execution", hidden: true })) expect(button.hasAttribute("disabled")).toBe(true);
    const before = apiFetch.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Check again", hidden: true }));
    await waitFor(() => expect(apiFetch.mock.calls.length).toBeGreaterThan(before));
  });

});
