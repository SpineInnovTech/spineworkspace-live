// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActiveContextBundle } from "@integratewise/context-contracts";
import type { InteractionControl } from "@integratewise/workbench-config";

import {
  ContextActionSlot,
  decideContextActions,
  type ContextActionDecisionInput,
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
      projectionId: "sales",
      viewId: "pipeline",
      selectionId: "opportunity-1",
    },
    objective: "Prepare the governed follow-up",
    capabilityIds: ["sales.follow-up.prepare"],
    candidate: {
      origin: "external",
      evidenceIds: ["evidence-1"],
      canonical: false,
    },
    proposal: { proposalId: "proposal-1", status: "pending" },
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
        "Ask Twin hidden: the server profile did not permit it.",
        "Assign Twin hidden: the server profile did not permit it.",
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
      "Ask Twin disabled: a permitted context bundle is required.",
      "Assign Twin disabled: a concrete objective is required.",
      "Assign Twin disabled: an allowed contextual capability is required.",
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
      "Ask Twin disabled: the context bundle does not match the current tenant, view, or selection."
    );
    expect(decision.reasons).toContain(
      "Store in Spine unavailable: this record is already canonical."
    );
  });
});

describe("ContextActionSlot", () => {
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
      screen.getByText("Assign Twin disabled: a concrete objective is required.")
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
});
