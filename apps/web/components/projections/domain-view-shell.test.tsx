// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@spineworkspace/workbench-config";

import {
  DomainViewShell,
  type AuthorizedProjectionPayload,
  type DomainViewInteractions,
} from "./domain-view-shell";
import { ProjectionShell } from "./projection-shell";

const now = new Date("2026-08-09T08:00:00.000Z");

const view: ResolvedWorkView = {
  id: "pipeline",
  label: "Server Pipeline",
  path: "pipeline",
  kind: "board",
  entity: "opportunity",
  description: "Server-selected opportunities",
};

function profile(overrides: Partial<ResolvedProjectionProfile> = {}): ResolvedProjectionProfile {
  return {
    status: "configured",
    projectionId: "sales",
    dimensions: {
      tenantId: "tenant-1",
      workspaceId: "workspace-1",
      principalId: "principal-1",
      hostname: "sales.spineworkspace.com",
      roleIds: ["sales"],
      departmentIds: ["sales"],
      industryId: null,
      activeEntityId: "opportunity-1",
      activeWorkId: null,
      policySnapshotId: "policy-1",
    },
    navigation: { common: [], work: [view], ecosystem: [], platform: [] },
    selectedView: view,
    fieldVisibility: [],
    contextLimits: {
      maxEntities: 10,
      maxRelationships: 10,
      relationshipDepth: 1,
      maxFields: 10,
      maxContextBytes: 131_072,
    },
    capabilities: ["sales.follow-up.prepare", "twin.ask", "twin.assign"],
    skills: [],
    agents: [],
    workflows: [],
    pipelines: [],
    interactionPolicy: {
      placement: "contextual",
      globalSticky: false,
      twinState: "silent",
      controls: [
        { id: "store-in-spine", label: "Store in Spine" },
        { id: "ask-twin", label: "Ask your Twin" },
        { id: "assign-twin", label: "Assign your Twin" },
        {
          id: "approve-twin-action",
          label: "Approve Twin's Action",
          proposalId: "proposal-1",
        },
      ],
    },
    ...overrides,
  };
}

const entity = {
  id: "opportunity-1",
  entity_type: "opportunity",
  name: "Acme renewal",
  status: "review",
  metadata: { amount: 125000, stage: "Review" },
  source_tool: "salesforce",
  source_id: "opp-1",
  tenant_id: "tenant-1",
  created_at: "2026-08-01T08:00:00.000Z",
  updated_at: "2026-08-09T07:55:00.000Z",
  provenance: {
    source_tool_id: "salesforce",
    source_tool_name: "Salesforce",
    raw_id: "opp-1",
    synced_at: "2026-08-09T07:55:00.000Z",
    confidence: 0.93,
  },
};

const provenance = {
  spine_read_at: "2026-08-09T07:55:00.000Z",
  knowledge_read_at: "2026-08-09T07:54:00.000Z",
  signals_read_at: "2026-08-09T07:56:00.000Z",
  composed_at: "2026-08-09T07:57:00.000Z",
  projection_version: "1.0.0",
  source_tenants: ["tenant-1"],
  entity_counts: { opportunity: 1 },
  signal_counts: { high: 1 },
  knowledge_topics: 0,
  compose_duration_ms: 24,
  cache_hits: ["spine"],
  cache_misses: [] as string[],
};

function payload(
  changes: {
    profile?: ResolvedProjectionProfile;
    entities?: Record<string, (typeof entity)[]>;
    provenance?: typeof provenance;
    readinessState?: "off" | "adding" | "seeded" | "live";
  } = {}
): AuthorizedProjectionPayload {
  const authorizedProfile = changes.profile ?? profile();
  const authorizedEntities = changes.entities ?? { opportunity: [entity] };
  const authorizedProvenance = changes.provenance ?? provenance;
  const capability = {
    id: "sales.follow-up.prepare",
    name: "Prepare follow-up",
    description: "Prepare a governed follow-up for review.",
    category: "communication",
    status: "available" as const,
    required_connectors: ["salesforce"],
    connected_connectors: ["salesforce"],
    metadata: { route: "sales.follow-up.prepare" },
  };
  const governance = {
    capability_id: "sales.follow-up.prepare",
    decision: "approval_required" as const,
    reason: "A human must approve external communication.",
    approver: "sales-manager",
  };
  const signal = {
    id: "signal-1",
    type: "renewal_review",
    severity: "high" as const,
    entity_id: "opportunity-1",
    entity_type: "opportunity",
    title: "Renewal requires review",
    description: "The opportunity changed stage.",
    data: { evidenceIds: ["evidence-1"] },
    created_at: "2026-08-09T07:56:00.000Z",
    acknowledged: false,
  };
  const proposal = {
    id: "proposal-1",
    type: "follow_up",
    title: "Prepare customer follow-up",
    description: "Prepare the governed follow-up for human review.",
    status: "pending" as const,
    created_by: "twin",
    created_at: "2026-08-09T07:58:00.000Z",
    expires_at: "2026-08-09T08:30:00.000Z",
    owner: { kind: "record" as const, id: "opportunity-1" },
    entity_id: "opportunity-1",
    entity_type: "opportunity",
    capability_id: "sales.follow-up.prepare",
    action_id: "action-1",
  };
  const action = {
    id: "action-1",
    capability_id: "sales.follow-up.prepare",
    label: "Prepare customer follow-up",
    description: "Prepare a follow-up without external execution.",
    type: "inline" as const,
    requires_approval: true,
    binding_id: "binding-follow-up-1",
    owner: {
      kind: "record" as const,
      id: "opportunity-1",
      entity_id: "opportunity-1",
      entity_type: "opportunity",
    },
    objective: "Prepare the governed follow-up",
    risk: "high",
    metadata: {
      entityId: "opportunity-1",
      objective: "Prepare the governed follow-up",
      risk: "high",
    },
  };
  return {
    workbench: {
      workspace_id: "workspace-1",
      tenant_id: "tenant-1",
      projection_id: "sales",
      department: "sales",
      domain: "revenue",
      profile: authorizedProfile,
      entities: authorizedEntities,
      relationships: [],
      timeline: [],
      memory: [],
      knowledge: {
        topic_summaries: [],
        learnings: [],
        recent_conversations: [],
        embeddings_available: true,
      },
      signals: [signal],
      capabilities: [capability],
      governance: [governance],
      actions: [action],
      twinContext: {
        department: "sales",
        domain: "revenue",
        entities: [entity],
        relationships: [],
        signals: [signal],
        memory: [],
        knowledge: {
          topic_summaries: [],
          learnings: [],
          recent_conversations: [],
          embeddings_available: true,
        },
        recent_proposals: [proposal],
        active_capabilities: [capability],
        governance_summary: [governance],
      },
      readiness: {
        department: "sales",
        overall_score: changes.readinessState === "adding" ? 0.4 : 1,
        overall_state: changes.readinessState ?? "live",
        buckets: [],
        calculated_at: "2026-08-09T07:57:00.000Z",
      },
      provenance: authorizedProvenance,
      composed_at: "2026-08-09T07:57:00.000Z",
      composed_by: "projection-engine",
      projection_version: "1.0.0",
    },
    metadata: authorizedProvenance,
  };
}

function activeContext(overrides: Partial<ActiveContextBundle> = {}): ActiveContextBundle {
  const uncertainty = {
    code: "missing_owner",
    summary: "Owner has not been resolved.",
    sourceRefs: ["salesforce:opp-1"],
  };
  const anchor = {
    canonicalId: "opportunity-1",
    canonicalType: "opportunity",
    lifecycleState: "active",
    externalIdentities: [{ source: "salesforce", externalId: "opp-1" }],
    provenance: [{ sourceRef: "salesforce:opp-1", observedAt: "2026-08-09T07:55:00.000Z" }],
    freshness: 0.95,
    evidence: [
      {
        sourceRef: "salesforce:opp-1",
        observedAt: "2026-08-09T07:55:00.000Z",
        summary: "Stage changed to review.",
      },
    ],
    knownRelationships: [],
    unresolvedLinks: [],
    uncertainties: [uncertainty],
  };
  return {
    contextId: "context-1",
    tenantId: "tenant-1",
    principal: {
      principalId: "principal-1",
      sessionId: "session-1",
      roles: ["sales"],
      permissions: ["context:read"],
    },
    projection: {
      projectionId: "sales",
      viewId: "pipeline",
      requestedScopes: ["entity", "evidence", "capabilities"],
      relationshipTraversal: { requested: 1, applied: 1, maximum: 2 },
    },
    selection: {
      entityId: "opportunity-1",
      entityType: "opportunity",
      fields: { stage: "review" },
    },
    entityContext: {
      anchor,
      resolvedRelatedEntities: [],
      coverage: 0.7,
      freshness: 0.95,
      confidence: 0.8,
      evidence: anchor.evidence,
      provenance: anchor.provenance,
      knownRelationships: [],
      unresolvedLinks: [],
      uncertainties: [uncertainty],
    },
    entity360: null,
    formation: {
      state: "partial",
      anchorEntityId: "opportunity-1",
      resolvedRelatedEntityCount: 0,
      requiredRelationshipGroups: [],
      satisfiedRelationshipGroups: [],
      missingRelationshipGroups: [],
      requiredRelationshipClasses: [],
      satisfiedRelationshipClasses: [],
      missingRelationshipClasses: [],
      unresolvedLinks: [],
      uncertainties: [uncertainty],
      coverage: 0.7,
      freshness: 0.95,
      confidence: 0.8,
      evidenceCount: 1,
      evaluatedAt: "2026-08-09T08:00:00.000Z",
      policyVersion: "formation.v1",
    },
    knowledge: { items: [], completeness: "partial", missingSources: ["meeting-notes"] },
    memory: { session: [], user: [], work: [], entity: [], organization: [] },
    evidence: {
      items: [
        {
          evidenceId: "evidence-1",
          sourceRef: "salesforce:opp-1",
          observedAt: "2026-08-09T07:55:00.000Z",
          freshness: "recent",
          authority: "system_of_record",
          summary: "Stage changed to review.",
          redacted: false,
        },
      ],
      aiOutputs: [],
    },
    capabilities: [
      {
        capabilityId: "sales.follow-up.prepare",
        allowed: true,
        reason: "Permitted for this context.",
        requiresApproval: true,
      },
    ],
    policy: {
      policyId: "policy-1",
      version: "1",
      evaluatedAt: "2026-08-09T08:00:00.000Z",
      maximumRelationshipDepth: 2,
      redactedFields: [],
      allowDegradedEntity360: true,
      allowedScopes: ["entity", "evidence", "capabilities"],
    },
    freshness: {
      status: "recent",
      sources: [
        {
          sourceRef: "salesforce:opp-1",
          observedAt: "2026-08-09T07:55:00.000Z",
          status: "recent",
        },
      ],
    },
    uncertainty: { items: [uncertainty], unresolvedLinkCount: 0 },
    returnState: {
      route: "/pipeline",
      projectionId: "sales",
      selectionId: "opportunity-1",
      ownerId: "opportunity-1",
    },
    assemblyIntent: { purpose: "workbench_view" },
    receipt: {
      configSha: null,
      configAuthority: "unknown",
      policyId: "policy-1",
      policyVersion: "1",
      assembledAt: "2026-08-09T08:00:00.000Z",
      sourceRefs: [],
    },
    expiresAt: "2026-08-09T09:00:00.000Z",
    ...overrides,
  };
}

function renderReady(
  options: {
    authorizedPayload?: AuthorizedProjectionPayload | null;
    context?: ActiveContextBundle | null;
    requestedViewPath?: string;
    interactions?: DomainViewInteractions;
  } = {}
) {
  return render(
    <DomainViewShell
      status="ready"
      requestedViewPath={options.requestedViewPath ?? "pipeline"}
      view={view}
      authorizedPayload={
        options.authorizedPayload === undefined ? payload() : options.authorizedPayload
      }
      activeContext={options.context === undefined ? activeContext() : options.context}
      interactions={options.interactions}
      now={now}
    />
  );
}

vi.mock("@/lib/hooks/use-goals-context", () => ({
  useGoalsContext: () => ({ status: "idle" }),
}));

describe("DomainViewShell", () => {
  afterEach(cleanup);

  it("renders scoped goals ribbon when activeContext includes goalsContext", () => {
    renderReady({
      context: activeContext({
        goalsContext: {
          contract_version: "goals-canvas.v1",
          operating_profile_ref: {
            profile_id: "p1",
            version: 1,
            primary_category: "product",
            active_categories: ["product"],
          },
          evaluations: [
            {
              evaluation_id: "ev1",
              goal_id: "g1",
              goal_title: "Shell ribbon goal",
              result: "on_track",
              progress: 0.55,
              evaluated_at: "2026-10-24T00:00:00.000Z",
            },
          ],
        },
      }),
    });
    const ribbon = screen.getByTestId("workbench-scoped-context-ribbon");
    expect(within(ribbon).getByText("Shell ribbon goal")).toBeTruthy();
  });

  it("shows authorized Founder Business Context before Work without relabeling other records", () => {
    const founderView: ResolvedWorkView = {
      id: "strategic-hub",
      label: "Strategic Hub",
      path: "strategic-hub",
      kind: "canvas",
      entity: "strategic_objective",
      description: "Strategic planning and initiatives",
    };
    const founderProfile = profile({
      projectionId: "founder",
      dimensions: { ...profile().dimensions, hostname: "founder.spineworkspace.com" },
      selectedView: founderView,
      navigation: { common: [], work: [founderView], ecosystem: [], platform: [] },
    });
    const founderEntity = { ...entity, entity_type: "strategic_objective", name: "Expand retained revenue", status: "in_progress" };
    const authorized = payload({ profile: founderProfile, entities: { strategic_objective: [founderEntity] } });
    authorized.workbench.projection_id = "founder";
    authorized.workbench.twinContext.entities = [founderEntity];
    authorized.workbench.signals = [{
      ...authorized.workbench.signals[0], entity_id: founderEntity.id,
      entity_type: founderEntity.entity_type, title: "Retention below target",
    }];
    const context = activeContext({
      projection: { ...activeContext().projection, projectionId: "founder", viewId: founderView.id },
      businessContext: {
        goalLabel: "Keep existing customers growing",
        objectiveLabel: "Improve account retention",
        chainComplete: true,
        source: "projection_engine",
        kpis: [{ dimension: "retention", label: "Retention", currentValue: 82, targetValue: 90, unit: "%" }],
      },
    });
    render(<DomainViewShell status="ready" requestedViewPath={founderView.path} view={founderView}
      authorizedPayload={authorized} activeContext={context} now={now} />);
    const brief = screen.getByRole("region", { name: "Business context" });
    expect(within(brief).getByRole("heading", { name: "Keep existing customers growing" })).toBeTruthy();
    expect(within(brief).getByText("82% of 90% target")).toBeTruthy();
    expect(within(brief).getByText("Retention below target")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Strategic Hub records" })).toBeTruthy();
    expect(screen.queryByText("18 Connected")).toBeNull();
  });

  it("fails closed on an unbound Founder company overview instead of displaying unrelated records", () => {
    const overview: ResolvedWorkView = {
      id: "company-overview", label: "Company Overview", path: "company-overview",
      kind: "dashboard", entity: "workspace", description: "Metrics, KPIs, company health",
    };
    const founderProfile = profile({
      projectionId: "founder", selectedView: overview,
      navigation: { common: [], work: [overview], ecosystem: [], platform: [] },
    });
    const authorized = payload({ profile: founderProfile, entities: { workspace: [entity] } });
    authorized.workbench.projection_id = "founder";
    render(<DomainViewShell status="ready" requestedViewPath={overview.path} view={overview}
      authorizedPayload={authorized} activeContext={null} now={now} />);
    expect(screen.getByRole("status", { name: "Founder overview unavailable" })).toBeTruthy();
    expect(screen.queryByText("Acme renewal")).toBeNull();
  });

  it("renders truthful view, canvas, and execution adapters from the authorized compose payload", async () => {
    const user = userEvent.setup();
    renderReady();

    expect(screen.getByRole("heading", { name: "Server Pipeline" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "View" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Canvas" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Execution" })).toBeTruthy();
    expect(screen.getByText("Acme renewal")).toBeTruthy();
    expect(screen.queryByText(/shell preview/i)).toBeNull();
    expect(screen.queryByText("Server Permitted Skill")).toBeNull();

    expect(screen.getAllByText("Renewal requires review").length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole("tab", { name: "Execution" }));
    expect(screen.getByText("Prepare follow-up")).toBeTruthy();
    expect(screen.getAllByText("approval required", { exact: false }).length).toBeGreaterThan(0);
  });

  it("fails closed for an authorized but unreviewed donor view", () => {
    const forecast: ResolvedWorkView = {
      id: "forecast",
      label: "Sales forecast",
      path: "forecast",
      kind: "dashboard",
      entity: "pipeline_metric",
      description: "Not yet accepted",
    };
    const forecastProfile = profile({
      selectedView: forecast,
      navigation: { common: [], work: [forecast], ecosystem: [], platform: [] },
    });
    render(
      <DomainViewShell
        status="ready"
        requestedViewPath="forecast"
        view={forecast}
        authorizedPayload={payload({ profile: forecastProfile, entities: {} })}
        activeContext={null}
        now={now}
      />
    );

    expect(
      screen.getByRole("status", { name: "Authorized donor adapter unavailable" })
    ).toBeTruthy();
    expect(screen.queryByText("Acme renewal")).toBeNull();
  });

  it("owns actions only in section and selected-record slots, never in a global group", async () => {
    const user = userEvent.setup();
    renderReady();

    expect(screen.queryByRole("group", { name: /global|workbench actions/i })).toBeNull();
    expect(screen.getByRole("group", { name: "Server Pipeline section actions" })).toBeTruthy();
    expect(screen.queryByRole("group", { name: "Acme renewal actions" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Select Acme renewal" }));
    const recordSlot = screen.getByRole("group", { name: "Acme renewal actions" });
    expect(recordSlot).toBeTruthy();
    expect(
      within(recordSlot).getByRole("button", { name: "Ask your Twin about Acme renewal" })
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Ask your Twin$/ })).toBeNull();
  });

  it("opens Twin from the invoking record with supplied evidence and restores focus on close", async () => {
    const user = userEvent.setup();
    renderReady();

    await user.click(screen.getByRole("button", { name: "Select Acme renewal" }));
    const invoker = screen.getByRole("button", { name: "Ask your Twin about Acme renewal" });
    await user.click(invoker);

    const panel = screen.getByRole("dialog", { name: "Twin context for Acme renewal" });
    expect(panel).toBeTruthy();
    expect(panel.ownerDocument.activeElement).toBe(panel);
    expect(within(panel).getByText("salesforce:opp-1")).toBeTruthy();
    expect(within(panel).getByText("recent")).toBeTruthy();
    expect(within(panel).getByText("Owner has not been resolved.")).toBeTruthy();
    expect(within(panel).getByText("Stage changed to review.")).toBeTruthy();
    expect(within(panel).getByText("sales.follow-up.prepare")).toBeTruthy();
    expect(within(panel).getByText("high")).toBeTruthy();
    expect(within(panel).getByText("pending")).toBeTruthy();
    expect(within(panel).queryByText("Q3 operating plan")).toBeNull();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Twin context for Acme renewal" })).toBeNull();
    expect(invoker.ownerDocument.activeElement).toBe(invoker);
  });

  it("supports roving tab focus with arrows, Home, and End", async () => {
    const user = userEvent.setup();
    renderReady();

    const viewTab = screen.getByRole("tab", { name: "View" });
    viewTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Canvas" }).getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Execution" }).getAttribute("aria-selected")).toBe(
      "true"
    );
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "View" }).getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Execution" }).getAttribute("aria-selected")).toBe(
      "true"
    );
  });

  it("never exposes mock agent or fabricated execution controls", async () => {
    const user = userEvent.setup();
    renderReady();

    expect(screen.queryByRole("tab", { name: /agent activation/i })).toBeNull();
    await user.click(screen.getByRole("tab", { name: "Execution" }));
    await user.click(screen.getByRole("button", { name: "Inspect governed action →" }));
    expect(
      screen.getByRole("button", { name: "Execute Prepare follow-up" }).hasAttribute("disabled")
    ).toBe(true);
    expect(screen.queryByText(/successfully executed/i)).toBeNull();
  });

  it("keeps mutation controls disabled until explicit owner-bound handlers are supplied", async () => {
    const user = userEvent.setup();
    renderReady();

    await user.click(screen.getByRole("button", { name: "Select Acme renewal" }));
    expect(
      screen
        .getByRole("button", { name: "Assign your Twin for Acme renewal" })
        .hasAttribute("disabled")
    ).toBe(true);

    await user.click(screen.getByRole("tab", { name: "Execution" }));
    expect(
      screen
        .getByRole("button", { name: "Approve Twin's Action for Acme renewal" })
        .hasAttribute("disabled")
    ).toBe(true);
  });

  it("preserves assign intent and invokes its explicit owner-bound handler", async () => {
    const user = userEvent.setup();
    const onAssignTwin = vi.fn();
    renderReady({ interactions: { onAssignTwin } });

    await user.click(screen.getByRole("button", { name: "Select Acme renewal" }));
    await user.click(screen.getByRole("button", { name: "Assign your Twin for Acme renewal" }));

    expect(onAssignTwin).toHaveBeenCalledWith(
      expect.objectContaining({
        intent: "assign",
        owner: expect.objectContaining({ kind: "record", id: "opportunity-1" }),
      })
    );
    expect(screen.getByRole("dialog", { name: "Twin assignment for Acme renewal" })).toBeTruthy();
    expect(screen.getByText("Prepare the governed follow-up")).toBeTruthy();
  });

  it.each([
    ["loading", "Loading authorized projection"],
    ["forbidden", "Projection forbidden"],
    ["error", "Projection error"],
  ] as const)("renders the honest %s state", (status, accessibleName) => {
    render(
      <DomainViewShell
        status={status}
        requestedViewPath="pipeline"
        view={view}
        authorizedPayload={null}
        activeContext={null}
        errorMessage={
          status === "error" ? "The Gateway could not compose this projection." : undefined
        }
        now={now}
      />
    );

    expect(screen.getByRole("status", { name: accessibleName })).toBeTruthy();
    expect(screen.queryByText("Acme renewal")).toBeNull();
  });

  it("renders honest empty, partial, stale, and degraded compose states", () => {
    const { rerender } = render(
      <DomainViewShell
        status="ready"
        requestedViewPath="pipeline"
        view={view}
        authorizedPayload={payload({ entities: {} })}
        activeContext={activeContext()}
        now={now}
      />
    );
    expect(screen.getByRole("status", { name: "Empty projection" })).toBeTruthy();

    rerender(
      <DomainViewShell
        status="ready"
        requestedViewPath="pipeline"
        view={view}
        authorizedPayload={payload({
          provenance: { ...provenance, cache_misses: ["knowledge"] },
        })}
        activeContext={activeContext()}
        now={now}
      />
    );
    expect(screen.getByRole("status", { name: "Partial projection" })).toBeTruthy();

    rerender(
      <DomainViewShell
        status="ready"
        requestedViewPath="pipeline"
        view={view}
        authorizedPayload={payload({
          provenance: {
            ...provenance,
            spine_read_at: "2026-08-09T05:00:00.000Z",
            composed_at: "2026-08-09T05:01:00.000Z",
          },
        })}
        activeContext={activeContext()}
        now={now}
      />
    );
    expect(screen.getByRole("status", { name: "Stale projection" })).toBeTruthy();

    rerender(
      <DomainViewShell
        status="ready"
        requestedViewPath="pipeline"
        view={view}
        authorizedPayload={payload({ readinessState: "adding" })}
        activeContext={activeContext()}
        now={now}
      />
    );
    expect(screen.getByRole("status", { name: "Degraded projection" })).toBeTruthy();

    rerender(
      <DomainViewShell
        status="ready"
        requestedViewPath="pipeline"
        view={view}
        authorizedPayload={payload({ readinessState: "seeded" })}
        activeContext={activeContext()}
        now={now}
      />
    );
    expect(screen.getByRole("status", { name: "Degraded projection" })).toBeTruthy();
  });

  it.each([
    ["absent payload", null, "pipeline"],
    [
      "payload profile mismatch",
      payload({ profile: profile({ projectionId: "finance" }) }),
      "pipeline",
    ],
    ["URL/view mismatch", payload(), "tampered-route"],
  ] as const)("fails closed for %s without a static registry fallback", (_label, body, path) => {
    renderReady({ authorizedPayload: body, requestedViewPath: path });

    expect(screen.getByRole("status", { name: "Authorized projection unavailable" })).toBeTruthy();
    expect(screen.queryByText("Acme renewal")).toBeNull();
    expect(screen.queryByText("Prospect Research")).toBeNull();
  });
});

describe("projection runtime shell", () => {
  afterEach(cleanup);

  it("does not publish a global Twin launcher outside a contextual action slot", () => {
    render(
      <ProjectionShell
        breadcrumb={["Workspace", "Pipeline"]}
        title="Pipeline"
        entity="opportunity"
        projection="board"
      >
        <p>Authorized content</p>
      </ProjectionShell>
    );

    expect(screen.queryByRole("button", { name: "Twin" })).toBeNull();
  });
});

describe("cs host alias resolution", () => {
  afterEach(cleanup);

  const atRiskView: ResolvedWorkView = {
    id: "at-risk",
    label: "At-Risk Accounts",
    path: "at-risk",
    kind: "table",
    entity: "account",
    description: "Accounts with churn or renewal risk",
  };

  const account360View: ResolvedWorkView = {
    id: "account-360",
    label: "Account 360",
    path: "account-360",
    kind: "dashboard",
    entity: "account",
    description: "Single-account 360 — canonical identity, signals, work, evidence",
  };

  const accountEntity = {
    id: "account-1",
    entity_type: "account",
    name: "Acme Corp",
    status: "at_risk",
    metadata: { health_score: 42, churn_risk: "high" },
    source_tool: "hubspot",
    source_id: "acct-1",
    tenant_id: "tenant-1",
    created_at: "2026-08-01T08:00:00.000Z",
    updated_at: "2026-08-09T07:55:00.000Z",
    provenance: {
      source_tool_id: "hubspot",
      source_tool_name: "HubSpot",
      raw_id: "acct-1",
      synced_at: "2026-08-09T07:55:00.000Z",
      confidence: 0.9,
    },
  };

  const accountSignal = {
    id: "signal-acct-1",
    type: "renewal_risk",
    severity: "high" as const,
    entity_id: "account-1",
    entity_type: "account",
    title: "Renewal risk elevated",
    description: "Health declined.",
    data: {},
    created_at: "2026-08-09T07:56:00.000Z",
    acknowledged: false,
  };

  function csProfile(view_: ResolvedWorkView): ResolvedProjectionProfile {
    return profile({
      projectionId: "account-success",
      selectedView: view_,
      navigation: { common: [], work: [view_], ecosystem: [], platform: [] },
      dimensions: {
        tenantId: "tenant-1",
        workspaceId: "workspace-1",
        principalId: "principal-1",
        hostname: "cs.spineworkspace.com",
        roleIds: ["cs"],
        departmentIds: ["account-success"],
        industryId: null,
        activeEntityId: null,
        activeWorkId: null,
        policySnapshotId: "policy-1",
      },
    });
  }

  function csPayload(
    view_: ResolvedWorkView,
    entities: Record<string, (typeof accountEntity)[]>
  ): AuthorizedProjectionPayload {
    const body = payload({ profile: csProfile(view_), entities });
    body.workbench.projection_id = "account-success";
    body.workbench.signals = [accountSignal];
    return body;
  }

  it("dispatches a bound adapter through the cs host alias to the canonical projection", () => {
    render(
      <DomainViewShell
        status="ready"
        requestedViewPath="at-risk"
        view={atRiskView}
        authorizedPayload={csPayload(atRiskView, { account: [accountEntity] })}
        activeContext={null}
        now={now}
      />
    );

    expect(screen.getByText("Risk truth")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Select Acme Corp" })).toBeTruthy();
  });

  it("slices the cs-today payload to declared kinds before the synthesis adapter runs", () => {
    const csTodayView: ResolvedWorkView = {
      id: "cs-today",
      label: "CS Today",
      path: "cs-today",
      kind: "dashboard",
      entity: "account",
      description: "CS daily operating surface",
    };
    const riskEntity = {
      ...accountEntity,
      id: "risk-1",
      entity_type: "risk",
      name: "Champion exit",
      metadata: { severity: "critical", status: "open" },
    };
    const undeclaredDeal = {
      ...accountEntity,
      id: "deal-1",
      entity_type: "deal",
      name: "Undeclared deal",
      metadata: {},
    };
    render(
      <DomainViewShell
        status="ready"
        requestedViewPath="cs-today"
        view={csTodayView}
        authorizedPayload={csPayload(csTodayView, {
          account: [accountEntity],
          risk: [riskEntity],
          deal: [undeclaredDeal],
        })}
        activeContext={null}
        now={now}
      />
    );

    expect(screen.getByText("Today truth")).toBeTruthy();
    expect(screen.getByText("Champion exit")).toBeTruthy();
    // The undeclared kind never reaches the synthesis adapter.
    expect(screen.queryByText("Undeclared deal")).toBeNull();
    expect(
      screen.getByText(
        (_, element) => element?.textContent === "2 authorized records across 2 kinds"
      )
    ).toBeTruthy();
  });

  it("does not silently inherit: an unbound view under the cs alias renders the canonical fallback", () => {
    const unboundAccount = {
      ...accountEntity,
      id: "account-2",
      name: "Globex Inc",
      metadata: {},
    };
    render(
      <DomainViewShell
        status="ready"
        requestedViewPath="account-360"
        view={account360View}
        authorizedPayload={csPayload(account360View, { account: [unboundAccount] })}
        activeContext={null}
        now={now}
      />
    );

    expect(screen.queryByText("Risk truth")).toBeNull();
    expect(screen.getByRole("status", { name: "Source freshness" })).toBeTruthy();
    expect(screen.getAllByText("Globex Inc").length).toBeGreaterThanOrEqual(1);
  });

  it("fails closed for an unreviewed view under the cs alias", () => {
    const unreviewed: ResolvedWorkView = {
      id: "mystery",
      label: "Mystery",
      path: "mystery",
      kind: "table",
      entity: "account",
      description: "Not yet accepted",
    };
    render(
      <DomainViewShell
        status="ready"
        requestedViewPath="mystery"
        view={unreviewed}
        authorizedPayload={csPayload(unreviewed, { account: [accountEntity] })}
        activeContext={null}
        now={now}
      />
    );

    expect(
      screen.getByRole("status", { name: "Authorized donor adapter unavailable" })
    ).toBeTruthy();
    expect(screen.queryByText("Risk truth")).toBeNull();
  });
});
