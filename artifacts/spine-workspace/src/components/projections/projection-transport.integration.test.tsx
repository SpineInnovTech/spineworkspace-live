// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DomainViewShell } from "./domain-view-shell";
import { parseAuthorizedProjectionPayload } from "@/lib/projection-runtime-contract";
import {
  routeProjectionRequest,
  type AuthenticatedProjectionContext,
} from "../../../../services/gateway/src/projections";

vi.mock("@/components/domain-views/registry", () => ({
  resolveViewComponent: () => null,
  VIEW_COMPONENTS: {},
}));

const authority: AuthenticatedProjectionContext = {
  tenantId: "tenant-transport",
  workspaceId: "workspace-transport",
  principalId: "principal-transport",
  hostname: "support.spineworkspace.com",
  roleIds: ["support-agent"],
  departmentIds: ["support"],
  industryId: null,
  policySnapshotId: "policy-transport",
  permissions: ["common:read", "work:read", "context:read", "twin:ask"],
  entitlements: ["support-workbench"],
  effectiveCapabilities: ["support.*", "knowledge.*", "twin.ask"],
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
  id: "ticket-transport-1",
  entity_type: "ticket",
  name: "Transported renewal",
  status: "active",
  metadata: JSON.stringify({ stage: "review" }),
  source_tool: "canonical-spine",
  source_id: "ticket-source-1",
  tenant_id: "tenant-transport",
  created_at: "2026-08-09T07:00:00.000Z",
  updated_at: "2026-08-09T07:55:00.000Z",
};

function database(rows: Array<typeof spineRecord>) {
  // Mirrors the engine's own queryDatabase mock: the assembler introspects
  // via PRAGMA table_info(spine_entities) with .all() directly on prepare().
  const pragmaColumns = [
    { name: "id" },
    { name: "entity_type" },
    { name: "name" },
    { name: "status" },
    { name: "metadata" },
    { name: "source_tool" },
    { name: "source_id" },
    { name: "tenant_id" },
    { name: "created_at" },
    { name: "updated_at" },
  ];
  return {
    prepare(query: string) {
      const runAll = async () => ({
        results: query.includes("PRAGMA table_info")
          ? pragmaColumns
          : query.includes("FROM spine_entities")
            ? rows
            : [],
      });
      return {
        all: runAll,
        first: async () => null,
        bind: () => ({
          all: runAll,
          first: async () => null,
        }),
      };
    },
  };
}

describe("real projection transport", () => {
  afterEach(cleanup);

  it("renders a real Spine entity after Engine compose and Gateway JSON serialization", async () => {
    const gatewayResponse = await routeProjectionRequest(
      new Request(
        "https://gateway.spineworkspace.com/api/v1/projections/compose/support?view=tickets"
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
    expect(payload.workbench.entities.ticket?.map((entity) => entity.id)).toEqual([
      "ticket-transport-1",
    ]);
    const selectedView = payload.workbench.profile.selectedView;
    if (!selectedView) throw new Error("Expected a server-selected view");

    render(
      <DomainViewShell
        status="ready"
        requestedViewPath="tickets"
        view={selectedView}
        authorizedPayload={payload}
        activeContext={null}
        now={new Date("2026-08-09T08:00:00.000Z")}
      />
    );

    expect(screen.getAllByText("Transported renewal").length).toBeGreaterThan(0);
  });

  type MutableGatewayBody = {
    workbench: {
      profile: { selectedView: { kind: string } };
      entities: { ticket: Array<{ tenant_id: unknown }> };
      relationships: unknown[];
      timeline: unknown[];
      memory: unknown[];
      knowledge: { learnings: unknown[] };
      signals: unknown[];
      capabilities: unknown[];
      governance: unknown[];
      actions: unknown[];
      twinContext: { recent_proposals: unknown[]; entities: unknown[] };
      readiness: { overall_state: string };
    };
    metadata: { cache_hits: unknown[] };
  };
  type MalformedMutation = readonly [string, (body: MutableGatewayBody) => void];

  it.each<MalformedMutation>([
    ["selected profile", (body) => (body.workbench.profile.selectedView.kind = "chart")],
    ["entity member", (body) => (body.workbench.entities.ticket[0].tenant_id = 7)],
    ["relationship member", (body) => body.workbench.relationships.push({ source: "spine" })],
    ["timeline member", (body) => body.workbench.timeline.push({ id: "timeline-bad" })],
    ["memory member", (body) => body.workbench.memory.push({ id: "memory-bad" })],
    ["knowledge member", (body) => body.workbench.knowledge.learnings.push({ id: "bad" })],
    ["signal member", (body) => body.workbench.signals.push({ id: "signal-bad" })],
    ["capability member", (body) => body.workbench.capabilities.push({ id: "cap-bad" })],
    ["governance member", (body) => body.workbench.governance.push({ decision: "allowed" })],
    ["action member", (body) => body.workbench.actions.push({ id: "action-bad" })],
    [
      "proposal member",
      (body) => body.workbench.twinContext.recent_proposals.push({ id: "proposal-bad" }),
    ],
    ["Twin member", (body) => body.workbench.twinContext.entities.push({ id: "twin-bad" })],
    ["readiness enum", (body) => (body.workbench.readiness.overall_state = "warming")],
    ["provenance member", (body) => (body.metadata.cache_hits = [7])],
  ])("rejects a malformed %s from real Gateway JSON", async (_label, mutate) => {
    const response = await routeProjectionRequest(
      new Request(
        "https://gateway.spineworkspace.com/api/v1/projections/compose/support?view=tickets"
      ),
      {
        DB: database([spineRecord]),
        CANONICAL_SPINE_DB: database([]),
      } as never,
      authority
    );
    const body = (await response.json()) as MutableGatewayBody;
    mutate(body);

    expect(parseAuthorizedProjectionPayload(body)).toBeNull();
  });
});
