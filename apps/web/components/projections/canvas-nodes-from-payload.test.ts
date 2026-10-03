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
