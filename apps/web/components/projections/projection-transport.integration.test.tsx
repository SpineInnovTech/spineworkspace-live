// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DomainViewShell } from "./domain-view-shell";
import { parseAuthorizedProjectionPayload } from "@/lib/projection-runtime-contract";
import {
  routeProjectionRequest,
  type AuthenticatedProjectionContext,
} from "../../../../services/gateway/src/projections";

const authority: AuthenticatedProjectionContext = {
  tenantId: "tenant-transport",
  workspaceId: "workspace-transport",
  principalId: "principal-transport",
  hostname: "sales.spineworkspace.com",
  roleIds: ["sales"],
  departmentIds: ["sales"],
  industryId: null,
  policySnapshotId: "policy-transport",
  permissions: ["common:read", "work:read", "context:read", "twin:ask"],
  entitlements: ["sales-workbench"],
  effectiveCapabilities: ["sales.*", "twin.ask"],
  fieldPolicy: { allowedFieldIds: ["*"], deniedFieldIds: [] },
  contextLimits: {
    maxEntities: 10,
    maxRelationships: 10,
    relationshipDepth: 1,
    maxFields: 20,
    maxContextBytes: 131_072,
  },
  interaction: {
    materialSignal: false,
    pendingProposalId: null,
    canApprovePendingProposal: false,
  },
  executableBindings: [],
};

const spineRecord = {
  id: "deal-transport-1",
  entity_type: "deal",
  name: "Transported renewal",
  status: "active",
  metadata: JSON.stringify({ stage: "review" }),
  source_tool: "canonical-spine",
  source_id: "deal-source-1",
  tenant_id: "tenant-transport",
  created_at: "2026-08-09T07:00:00.000Z",
  updated_at: "2026-08-09T07:55:00.000Z",
};

function database(rows: Array<typeof spineRecord>) {
  return {
    prepare(query: string) {
      return {
        bind() {
          return {
            all: async () => ({
              results: query.includes("FROM spine_entities") ? rows : [],
            }),
            first: async () => null,
          };
        },
      };
    },
  };
}

describe("real projection transport", () => {
  afterEach(cleanup);

  it("renders a real Spine entity after Engine compose and Gateway JSON serialization", async () => {
    const gatewayResponse = await routeProjectionRequest(
      new Request(
        "https://gateway.integratewise.ai/api/v1/projections/compose/sales?view=deals"
      ),
      {
        DB: database([spineRecord]),
        CANONICAL_SPINE_DB: database([]),
      } as never,
      authority
    );
    const serializedGatewayBody = await gatewayResponse.text();
    expect(gatewayResponse.status).toBe(200);
    const payload = parseAuthorizedProjectionPayload(JSON.parse(serializedGatewayBody));
    if (!payload) throw new Error("Expected an authorized projection");
    expect(payload.workbench.entities.deal?.map((entity) => entity.id)).toEqual([
      "deal-transport-1",
    ]);
    const selectedView = payload.workbench.profile.selectedView;
    if (!selectedView) throw new Error("Expected a server-selected view");

    render(
      <DomainViewShell
        status="ready"
        requestedViewPath="deals"
        view={selectedView}
        authorizedPayload={payload}
        activeContext={null}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );

    expect(screen.getByText("Transported renewal")).toBeTruthy();
  });

  it.each([
    ["selected profile", (body: any) => (body.workbench.profile.selectedView.kind = "chart")],
    ["entity member", (body: any) => (body.workbench.entities.deal[0].tenant_id = 7)],
    ["relationship member", (body: any) => body.workbench.relationships.push({ source: "spine" })],
    ["timeline member", (body: any) => body.workbench.timeline.push({ id: "timeline-bad" })],
    ["memory member", (body: any) => body.workbench.memory.push({ id: "memory-bad" })],
    ["knowledge member", (body: any) => body.workbench.knowledge.learnings.push({ id: "bad" })],
    ["signal member", (body: any) => body.workbench.signals.push({ id: "signal-bad" })],
    ["capability member", (body: any) => body.workbench.capabilities.push({ id: "cap-bad" })],
    ["governance member", (body: any) => body.workbench.governance.push({ decision: "allowed" })],
    ["action member", (body: any) => body.workbench.actions.push({ id: "action-bad" })],
    [
      "proposal member",
      (body: any) => body.workbench.twinContext.recent_proposals.push({ id: "proposal-bad" }),
    ],
    ["Twin member", (body: any) => body.workbench.twinContext.entities.push({ id: "twin-bad" })],
    ["readiness enum", (body: any) => (body.workbench.readiness.overall_state = "warming")],
    ["provenance member", (body: any) => (body.metadata.cache_hits = [7])],
  ])("rejects a malformed %s from real Gateway JSON", async (_label, mutate) => {
    const response = await routeProjectionRequest(
      new Request(
        "https://gateway.integratewise.ai/api/v1/projections/compose/sales?view=deals"
      ),
      {
        DB: database([spineRecord]),
        CANONICAL_SPINE_DB: database([]),
      } as never,
      authority
    );
    const body = await response.json();
    mutate(body);

    expect(parseAuthorizedProjectionPayload(body)).toBeNull();
  });
});
