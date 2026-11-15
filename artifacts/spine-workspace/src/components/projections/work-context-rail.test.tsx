// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkContextRail } from "./work-context-rail";
import type { AuthorizedProjectionPayload, AuthorizedProposal, AuthorizedTimelineEvent } from "./domain-view-shell";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";

describe("WorkContextRail — Truthful Context and Proposal Rendering", () => {
  afterEach(() => {
    cleanup();
  });

  const basePayload: AuthorizedProjectionPayload = {
    view: {
      id: "sales-leads",
      entity: "lead",
      domain: "sales",
      title: "Sales Leads",
      description: "Manage incoming leads",
    } as any,
    profile: "base",
    tenantId: "tenant-mock",
    workbench: {
      entities: [],
      signals: [],
      capabilities: [],
      timeline: [],
      twinContext: {
        recent_proposals: [],
      },
    },
    provenance: {
      spine_read_at: new Date().toISOString(),
      knowledge_read_at: new Date().toISOString(),
      signals_read_at: new Date().toISOString(),
      composed_at: new Date().toISOString(),
      projection_version: "1.0.0",
    },
  };

  it("renders truthful empty states when no active context, evidence, or proposals exist", () => {
    render(
      <WorkContextRail
        payload={basePayload}
        activeContext={null}
      />
    );

    // Section 1: Business Context
    expect(screen.getByText("Business Context")).toBeDefined();
    expect(screen.getByText("No active goal linked to this operational context.")).toBeDefined();

    // Section 2: Key details
    expect(screen.getByText("Key details")).toBeDefined();
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThanOrEqual(4); // Work ID, Owner, Business area, Target timeline

    // Section 3: Evidence
    expect(screen.getByText("No attached evidence events recorded.")).toBeDefined();

    // Section 4: Twin prepared proposal
    expect(screen.getByText("No pending proposals")).toBeDefined();
    expect(screen.queryByRole("button", { name: "View all →" })).toBeNull();
    expect(screen.queryByText("Twin prepared")).toBeNull();
    expect(screen.getByText("The Twin will suggest actions when operational signals require attention.")).toBeDefined();
  });

  it("renders real business context, timeline events, and pending proposals when provided", () => {
    const mockProposal: AuthorizedProposal = {
      id: "prop-456",
      type: "lead_enrichment",
      title: "Enrich Acme Corp lead data",
      description: "Query Apollo and LinkedIn to update decision maker contacts.",
      status: "pending",
      created_by: "Spine Twin",
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 86400000).toISOString(),
      owner: { kind: "agent", id: "twin-sales" },
      entity_id: "lead-789",
      entity_type: "lead",
      capability_id: "apollo.lead.enrich",
      action_id: "enrich-contacts",
    };

    const mockTimeline: AuthorizedTimelineEvent[] = [
      {
        id: "evt-1",
        type: "lead.created",
        title: "New inbound lead captured",
        actor: "Website Webhook",
        timestamp: new Date().toISOString(),
      },
    ];

    const payloadWithData: AuthorizedProjectionPayload = {
      ...basePayload,
      workbench: {
        ...basePayload.workbench,
        timeline: mockTimeline,
        twinContext: {
          recent_proposals: [mockProposal],
        },
      },
    };

    const mockActiveContext: ActiveContextBundle = {
      contextId: "ctx-lead-789",
      businessContext: {
        goalLabel: "Acquire 50 Enterprise Logos",
        objectiveLabel: "Drive conversion across high-intent inbound leads.",
        owner: "Sarah Connor",
        businessArea: "Revenue Growth",
        timeline: "Q4 2026",
      } as any,
    } as any;

    const onApprove = vi.fn();

    render(
      <WorkContextRail
        payload={payloadWithData}
        activeContext={mockActiveContext}
        onApproveProposal={onApprove}
      />
    );

    // Section 1
    expect(screen.getByText("Acquire 50 Enterprise Logos")).toBeDefined();
    expect(screen.getByText("Drive conversion across high-intent inbound leads.")).toBeDefined();

    // Section 2
    expect(screen.getByText("Sarah Connor")).toBeDefined();
    expect(screen.getByText("Revenue Growth")).toBeDefined();
    expect(screen.getByText("Q4 2026")).toBeDefined();

    // Section 3
    expect(screen.getByText("New inbound lead captured")).toBeDefined();

    // Section 4
    expect(screen.getByText("Enrich Acme Corp lead data")).toBeDefined();
    expect(screen.getByText("Query Apollo and LinkedIn to update decision maker contacts.")).toBeDefined();

    // Review Modal interaction
    const reviewBtn = screen.getByRole("button", { name: "Review plan" });
    fireEvent.click(reviewBtn);
    expect(onApprove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onApprove).not.toHaveBeenCalled();
    fireEvent.click(reviewBtn);
    expect(onApprove).not.toHaveBeenCalled();

    expect(screen.getByText("Review Proposal: prop-456")).toBeDefined();
    expect(screen.getByText("Capability:")).toBeDefined();
    expect(screen.getByText("apollo.lead.enrich")).toBeDefined();

    const approveBtn = screen.getByRole("button", { name: "Confirm Approval" });
    fireEvent.click(approveBtn);

    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(onApprove).toHaveBeenCalledWith("prop-456", { kind: "agent", id: "twin-sales" });
  });

  it("prefers goalsContext primary evaluation over legacy businessContext labels", () => {
    const mockActiveContext = {
      contextId: "ctx-1",
      goalsContext: {
        contract_version: "goals-canvas.v1",
        operating_profile_ref: null,
        evaluations: [
          {
            evaluation_id: "ev1",
            goal_id: "g1",
            goal_title: "Governed goal from Spine",
            explanation: "Deterministic evaluation copy",
            result: "at_risk",
            progress: 0.2,
            evaluated_at: new Date().toISOString(),
          },
        ],
      },
      businessContext: {
        goalLabel: "Legacy goal label",
        objectiveLabel: "Legacy objective",
      },
    } as ActiveContextBundle;

    render(<WorkContextRail payload={basePayload} activeContext={mockActiveContext} />);

    expect(screen.getByText("Governed goal from Spine")).toBeDefined();
    expect(screen.getByText("Deterministic evaluation copy")).toBeDefined();
    expect(screen.queryByText("Legacy goal label")).toBeNull();
  });
});
