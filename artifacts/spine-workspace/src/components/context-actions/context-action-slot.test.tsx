// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { InteractionControl } from "@spineworkspace/workbench-config";

import {
  ContextActionSlot,
  decideContextActions,
  orderByBusinessPriority,
  type ContextActionDecisionInput,
  type ContextualTwinInvocation,
} from "./context-action-slot";

const now = "2026-08-09T08:00:00.000Z";

const allControls: InteractionControl[] = [
  { id: "store-in-spine", label: "Store in Spine" },
  { id: "ask-twin", label: "Ask your Twin" },
  { id: "assign-twin", label: "Assign your Twin" },
  {
    id: "approve-twin-action",
    label: "Approve Twin's Action",
    proposalId: "proposal-1",
  },
];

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
      evaluatedAt: now,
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
      evaluatedAt: now,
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

function decisionInput(
  overrides: Partial<ContextActionDecisionInput> = {}
): ContextActionDecisionInput {
  return {
    controls: allControls,
    contextBundle: activeContext(),
    expected: {
      tenantId: "tenant-1",
      principalId: "principal-1",
      projectionId: "sales",
      viewId: "pipeline",
      selectionId: "opportunity-1",
      selectionType: "opportunity",
      returnRoute: "/pipeline",
      owner: { kind: "record", id: "opportunity-1" },
    },
    objective: "Prepare the governed follow-up",
    capabilityIds: ["sales.follow-up.prepare"],
    actionId: "action-1",
    candidate: {
      origin: "external",
      evidenceIds: ["evidence-1"],
      canonical: false,
    },
    proposal: {
      proposalId: "proposal-1",
      status: "pending",
      expiresAt: "2026-08-09T08:30:00.000Z",
      owner: { kind: "record", id: "opportunity-1" },
      entityId: "opportunity-1",
      entityType: "opportunity",
      capabilityId: "sales.follow-up.prepare",
      actionId: "action-1",
      governanceDecision: "approval_required",
    },
    bindings: {
      askTwin: true,
      assignTwin: true,
      storeInSpine: true,
      approve: true,
    },
    now,
    ...overrides,
  };
}

describe("ContextActionDecision", () => {
  afterEach(cleanup);

  it("makes each action available only when its exact contextual preconditions hold", () => {
    expect(decideContextActions(decisionInput())).toEqual({
      askTwin: "available",
      assignTwin: "available",
      storeInSpine: "available",
      approve: "available",
      proposalId: "proposal-1",
      reasons: [],
    });
  });

  it("hides actions omitted by the server profile even when browser context looks sufficient", () => {
    const decision = decideContextActions(decisionInput({ controls: [] }));

    expect(decision).toEqual({
      askTwin: "hidden",
      assignTwin: "hidden",
      storeInSpine: "hidden",
      approve: "hidden",
      reasons: [
        "Ask your Twin hidden: the server profile did not permit it.",
        "Assign your Twin hidden: the server profile did not permit it.",
        "Store in Spine hidden: the server profile did not permit it.",
        "Approve Twin's Action hidden: the server profile did not permit it.",
      ],
    });
  });

  it("disables permitted controls when context, objective, evidence, or proposal authority is incomplete", () => {
    const decision = decideContextActions(
      decisionInput({
        contextBundle: null,
        objective: " ",
        capabilityIds: [],
        candidate: { origin: "ai", evidenceIds: [], canonical: false },
        proposal: { proposalId: "different-proposal", status: "pending" },
      })
    );

    expect(decision).toMatchObject({
      askTwin: "disabled",
      assignTwin: "disabled",
      storeInSpine: "disabled",
      approve: "disabled",
    });
    expect(decision.reasons).toEqual([
      "Ask your Twin disabled: a permitted context bundle is required.",
      "Assign your Twin disabled: a concrete objective is required.",
      "Assign your Twin disabled: an allowed contextual capability is required.",
      "Store in Spine disabled: candidate evidence is required.",
      "Approve Twin's Action disabled: the pending proposal does not match this authority.",
    ]);
  });

  it("marks a canonical record already canonical and rejects a mismatched context bundle", () => {
    const context = activeContext({ tenantId: "different-tenant" });
    const decision = decideContextActions(
      decisionInput({
        contextBundle: context,
        candidate: { origin: "canonical", evidenceIds: [], canonical: true },
      })
    );

    expect(decision.askTwin).toBe("disabled");
    expect(decision.assignTwin).toBe("disabled");
    expect(decision.storeInSpine).toBe("already_canonical");
    expect(decision.reasons).toContain(
      "Ask your Twin disabled: the context bundle does not match the current tenant, view, or selection."
    );
    expect(decision.reasons).toContain(
      "Store in Spine unavailable: this record is already canonical."
    );
  });

  it("keeps server-permitted controls disabled without concrete executable bindings", () => {
    const decision = decideContextActions(
      decisionInput({
        bindings: {
          askTwin: false,
          assignTwin: false,
          storeInSpine: false,
          approve: false,
        },
      })
    );

    expect(decision).toMatchObject({
      askTwin: "disabled",
      assignTwin: "disabled",
      storeInSpine: "disabled",
      approve: "disabled",
    });
    expect(decision.reasons).toEqual(
      expect.arrayContaining([
        "Ask your Twin disabled: no executable contextual binding is available.",
        "Assign your Twin disabled: no executable contextual binding is available.",
        "Store in Spine disabled: no governed store binding is available.",
        "Approve Twin's Action disabled: no governed approval binding is available.",
      ])
    );
  });

  it.each([
    [
      "principal",
      activeContext({
        principal: { ...activeContext().principal, principalId: "principal-other" },
      }),
    ],
    [
      "entity type",
      activeContext({ selection: { ...activeContext().selection, entityType: "account" } }),
    ],
    [
      "return route",
      activeContext({ returnState: { ...activeContext().returnState, route: "/other" } }),
    ],
    [
      "return owner",
      activeContext({ returnState: { ...activeContext().returnState, ownerId: "signal-other" } }),
    ],
  ])("rejects a context bundle with mismatched %s authority", (_label, contextBundle) => {
    const decision = decideContextActions(decisionInput({ contextBundle }));

    expect(decision.askTwin).toBe("disabled");
    expect(decision.assignTwin).toBe("disabled");
    expect(decision.storeInSpine).toBe("disabled");
    expect(decision.approve).toBe("disabled");
  });

  it.each([
    ["missing return owner", { ownerId: undefined }],
    ["missing return selection", { selectionId: undefined }],
  ])("rejects context with %s instead of treating absence as a match", (_label, change) => {
    const current = activeContext();
    const decision = decideContextActions(
      decisionInput({
        contextBundle: activeContext({ returnState: { ...current.returnState, ...change } }),
      })
    );

    expect(decision.askTwin).toBe("disabled");
    expect(decision.approve).toBe("disabled");
  });

  it.each([
    ["expired", { expiresAt: "2026-08-09T07:59:59.000Z" }],
    ["owner", { owner: { kind: "record" as const, id: "opportunity-other" } }],
    ["entity", { entityId: "opportunity-other" }],
    ["capability", { capabilityId: "sales.other" }],
    ["governance", { governanceDecision: "allowed" as const }],
  ])("disables approval for a mismatched %s binding", (_label, proposalChange) => {
    const current = decisionInput().proposal!;
    const decision = decideContextActions(
      decisionInput({ proposal: { ...current, ...proposalChange } })
    );

    expect(decision.approve).toBe("disabled");
    expect(decision.proposalId).toBeUndefined();
  });
});

describe("ContextActionSlot", () => {
  afterEach(cleanup);

  it("exposes precise accessible names, disabled reasons, and keyboard invocation", async () => {
    const user = userEvent.setup();
    const onInvokeTwin = vi.fn();
    const decision = decideContextActions(
      decisionInput({
        objective: undefined,
        capabilityIds: [],
        candidate: { origin: "canonical", evidenceIds: [], canonical: true },
        proposal: undefined,
      })
    );

    render(
      <ContextActionSlot
        owner={{ kind: "record", id: "opportunity-1", label: "Acme renewal" }}
        decision={decision}
        invocation={{
          owner: { kind: "record", id: "opportunity-1", label: "Acme renewal" },
          contextBundle: activeContext(),
        }}
        onInvokeTwin={onInvokeTwin}
      />
    );

    const group = screen.getByRole("group", { name: "Acme renewal actions" });
    expect(group).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ask your Twin about Acme renewal" })).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Assign your Twin for Acme renewal" })
        .hasAttribute("disabled")
    ).toBe(true);
    expect(screen.getByText("Already canonical")).toBeTruthy();
    expect(
      screen.getByText("Assign your Twin disabled: a concrete objective is required.")
    ).toBeTruthy();

    await user.tab();
    const askButton = screen.getByRole("button", {
      name: "Ask your Twin about Acme renewal",
    });
    expect(askButton.ownerDocument.activeElement).toBe(askButton);
    await user.keyboard("{Enter}");
    expect(onInvokeTwin).toHaveBeenCalledWith(
      "ask",
      expect.objectContaining({ owner: expect.objectContaining({ id: "opportunity-1" }) }),
      expect.anything()
    );
  });

  it("invokes every enabled contextual action through its concrete handler", async () => {
    const user = userEvent.setup();
    const onInvokeTwin = vi.fn();
    const onStoreInSpine = vi.fn();
    const onApprove = vi.fn();
    const owner = { kind: "record" as const, id: "opportunity-1", label: "Acme renewal" };

    render(
      <ContextActionSlot
        owner={owner}
        decision={decideContextActions(decisionInput())}
        invocation={{ owner, contextBundle: activeContext() }}
        onInvokeTwin={onInvokeTwin}
        onStoreInSpine={onStoreInSpine}
        onApprove={onApprove}
      />
    );

    await user.click(screen.getByRole("button", { name: "Ask your Twin about Acme renewal" }));
    await user.click(screen.getByRole("button", { name: "Assign your Twin for Acme renewal" }));
    await user.click(screen.getByRole("button", { name: "Store Acme renewal in Spine" }));
    await user.click(
      screen.getByRole("button", { name: "Approve Twin's Action for Acme renewal" })
    );

    expect(onInvokeTwin.mock.calls.map(([intent]) => intent)).toEqual(["ask", "assign"]);
    expect(onStoreInSpine).toHaveBeenCalledWith(owner);
    expect(onApprove).toHaveBeenCalledWith("proposal-1", owner);
  });

  it("never enables an action whose concrete handler is absent", () => {
    const owner = { kind: "record" as const, id: "opportunity-1", label: "Acme renewal" };
    render(
      <ContextActionSlot
        owner={owner}
        decision={decideContextActions(decisionInput())}
        invocation={{ owner, contextBundle: activeContext() }}
      />
    );

    for (const button of screen.getAllByRole("button")) {
      expect(button.hasAttribute("disabled")).toBe(true);
    }
  });

  it("surfaces objective, goal and priority rank when the business chain is complete", () => {
    const owner = { kind: "record" as const, id: "opportunity-1", label: "Acme renewal" };
    render(
      <ContextActionSlot
        owner={owner}
        decision={decideContextActions(decisionInput())}
        invocation={{
          owner,
          contextBundle: activeContext(),
          businessAlignment: {
            objectiveId: "obj-a",
            objectiveLabel: "Maintain Customer Retention",
            goalId: "goal-a",
            goalLabel: "Average health score > 80",
            priorityRank: 1,
            kpis: [{ label: "Health score", currentValue: 78, unit: "score" }],
            chainComplete: true,
          },
        }}
      />
    );

    const businessLine = screen.getByTitle("Business context (canon §1A)");
    expect(businessLine.textContent).toContain("Priority 1");
    expect(businessLine.textContent).toContain("Maintain Customer Retention");
    expect(businessLine.textContent).toContain("Average health score > 80");
    expect(businessLine.textContent).toContain("Health score: 78score");
    // A complete chain must NOT show the partial marker.
    expect(businessLine.textContent).not.toContain("(partial chain)");
  });

  it("shows the '(partial chain)' marker and no rank when the chain is incomplete", () => {
    const owner = { kind: "record" as const, id: "opportunity-1", label: "Acme renewal" };
    render(
      <ContextActionSlot
        owner={owner}
        decision={decideContextActions(decisionInput())}
        invocation={{
          owner,
          contextBundle: activeContext(),
          businessAlignment: {
            kpis: [{ label: "Health score", currentValue: 78, unit: "score" }],
            chainComplete: false,
          },
        }}
      />
    );

    const businessLine = screen.getByTitle("Business context (canon §1A)");
    expect(businessLine.textContent).toContain("Health score: 78score");
    expect(businessLine.textContent).toContain("(partial chain)");
    expect(businessLine.textContent).not.toContain("Priority");
  });
});

describe("orderByBusinessPriority", () => {
  afterEach(cleanup);

  function invocation(
    id: string,
    businessAlignment?: ContextualTwinInvocation["businessAlignment"]
  ): ContextualTwinInvocation {
    return {
      owner: { kind: "record", id, label: id },
      contextBundle: null,
      ...(businessAlignment ? { businessAlignment } : {}),
    };
  }

  it("orders by business priority rank (1 = highest), not by incoming order", () => {
    const high = invocation("high", { kpis: [], chainComplete: true, priorityRank: 3 });
    const top = invocation("top", { kpis: [], chainComplete: true, priorityRank: 1 });
    const mid = invocation("mid", { kpis: [], chainComplete: true, priorityRank: 2 });

    const ordered = orderByBusinessPriority([high, top, mid]);
    expect(ordered.map((i) => i.owner.id)).toEqual(["top", "mid", "high"]);
  });

  it("sorts incomplete chains (no rank) after ranked work and keeps their stable order", () => {
    const ranked = invocation("ranked", { kpis: [], chainComplete: true, priorityRank: 2 });
    const partialA = invocation("partial-a", { kpis: [], chainComplete: false });
    const noAlignment = invocation("no-alignment");
    const partialB = invocation("partial-b", { kpis: [], chainComplete: false });

    const ordered = orderByBusinessPriority([partialA, ranked, noAlignment, partialB]);
    expect(ordered.map((i) => i.owner.id)).toEqual([
      "ranked",
      "partial-a",
      "no-alignment",
      "partial-b",
    ]);
  });
});
