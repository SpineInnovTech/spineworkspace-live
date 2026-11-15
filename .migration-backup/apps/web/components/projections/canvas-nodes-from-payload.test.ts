import { describe, expect, it } from "vitest";
import { canvasNodesFromPayload } from "./canvas-nodes-from-payload";

describe("canvasNodesFromPayload", () => {
  it("returns empty when no entities (never fabricates demo nodes)", () => {
    expect(
      canvasNodesFromPayload({
        workbench: { entities: {}, relationships: [] },
      } as any)
    ).toEqual([]);
    expect(canvasNodesFromPayload(null)).toEqual([]);
  });

  it("maps authorized entities into canvas nodes with layout", () => {
    const nodes = canvasNodesFromPayload({
      workbench: {
        entities: {
          account: [
            {
              id: "acct-1",
              name: "Acme",
              entity_type: "account",
              status: "at_risk",
            },
          ],
          opportunity: [
            {
              id: "opp-1",
              name: "Renewal",
              entity_type: "opportunity",
              status: "open",
            },
          ],
        },
        relationships: [{ source_id: "acct-1", target_id: "opp-1" }],
      },
    } as any);

    expect(nodes).toHaveLength(2);
    expect(nodes[0]).toMatchObject({
      id: "acct-1",
      title: "Acme",
      type: "entity",
      status: "at-risk",
      connections: ["opp-1"],
    });
    expect(nodes[1]?.title).toBe("Renewal");
    expect(nodes[0]?.x).toBeLessThan(nodes[1]?.x ?? Infinity);
  });

  it("uses canonical relationship fields and excludes edges outside the readable slice", () => {
    const nodes = canvasNodesFromPayload({ workbench: {
      entities: { account: [{ id: "a", name: "Account" }, { id: "b", name: "Renewal" }] },
      relationships: [
        { source_entity_id: "a", target_entity_id: "b", source_id: "wrong", target_id: "wrong" },
        { source_entity_id: "a", target_entity_id: "outside" },
      ],
    } } as any);
    expect(nodes[0]?.connections).toEqual(["b"]);
  });

  it("prefers entityHint bucket when present", () => {
    const nodes = canvasNodesFromPayload(
      {
        workbench: {
          entities: {
            account: [{ id: "a1", name: "A", entity_type: "account" }],
            ticket: [{ id: "t1", name: "T", entity_type: "ticket" }],
          },
          relationships: [],
        },
      } as any,
      { entityHint: "ticket" }
    );
    expect(nodes).toHaveLength(1);
    expect(nodes[0]?.id).toBe("t1");
    expect(nodes[0]?.type).toBe("task");
  });
});

import { canvasNodesFromContextEnvelope } from "./canvas-nodes-from-payload";
import type { CanvasContextEnvelope } from "@spineworkspace/contracts";

describe("canvasNodesFromContextEnvelope", () => {
  it("returns empty when no envelope or empty nodes", () => {
    expect(canvasNodesFromContextEnvelope(null)).toEqual([]);
    expect(
      canvasNodesFromContextEnvelope({
        nodes: [],
        edges: [],
      } as unknown as CanvasContextEnvelope)
    ).toEqual([]);
  });

  it("maps multimodal nodes and edges correctly into CanvasNodes", () => {
    const envelope: Partial<CanvasContextEnvelope> = {
      canvasId: "cnv_test_1",
      nodes: [
        {
          id: "node_work_1",
          nodeType: "work",
          title: "Execute Renewal",
          subtitle: "Hermes Governed Route B",
          status: "active",
          position: { x: 100, y: 150 },
          jsonbPayload: { priority: "P0" },
          badge: { label: "Multi-Agent Active", variant: "info" },
        },
        {
          id: "node_doc_1",
          nodeType: "document",
          title: "Master Agreement PDF",
          subtitle: "Clause 14.2 Grounded",
          status: "completed",
          position: { x: 300, y: 150 },
          linkedObjectId: "obj_agreement_pdf",
          jsonbPayload: { storage_uri: "r2://spine-documents/agreement.pdf" },
          badge: { label: "Indexed & Chained", variant: "success" },
        },
        {
          id: "node_img_1",
          nodeType: "image",
          title: "Sovereign Topology Diagram",
          subtitle: "Verified Frankfurt Enclave",
          status: "completed",
          position: { x: 500, y: 150 },
          linkedObjectId: "obj_topology_png",
          jsonbPayload: { visual_type: "diagram" },
          badge: { label: "Multimodal Vectorized", variant: "info" },
        },
        {
          id: "node_dec_1",
          nodeType: "decision",
          title: "Governed Approval",
          subtitle: "Policy Approved",
          status: "completed",
          position: { x: 700, y: 150 },
          jsonbPayload: { decision: "allow" },
        },
      ],
      edges: [
        {
          id: "e1",
          sourceId: "node_work_1",
          targetId: "node_doc_1",
          relationshipType: "governed_by",
          directed: true,
        },
        {
          id: "e2",
          sourceId: "node_doc_1",
          targetId: "node_img_1",
          relationshipType: "illustrates",
          directed: true,
        },
      ],
    };

    const canvasNodes = canvasNodesFromContextEnvelope(envelope as CanvasContextEnvelope);
    expect(canvasNodes).toHaveLength(4);

    // work -> task
    expect(canvasNodes[0]).toMatchObject({
      id: "node_work_1",
      type: "task",
      title: "Execute Renewal",
      description: "Hermes Governed Route B",
      x: 100,
      y: 150,
      connections: ["node_doc_1"],
    });
    expect(canvasNodes[0]?.tags).toContain("work");
    expect(canvasNodes[0]?.tags).toContain("Multi-Agent Active");

    // doc -> entity with linkedObjectId tag
    expect(canvasNodes[1]).toMatchObject({
      id: "node_doc_1",
      type: "entity",
      title: "Master Agreement PDF",
      connections: ["node_img_1"],
    });
    expect(canvasNodes[1]?.tags).toContain("obj_agreement_pdf");

    // img -> entity
    expect(canvasNodes[2]).toMatchObject({
      id: "node_img_1",
      type: "entity",
      title: "Sovereign Topology Diagram",
    });
    expect(canvasNodes[2]?.tags).toContain("image");
    expect(canvasNodes[2]?.tags).toContain("obj_topology_png");

    // decision -> decision
    expect(canvasNodes[3]).toMatchObject({
      id: "node_dec_1",
      type: "decision",
      title: "Governed Approval",
    });
  });
});
