import type { ConsumptionId, ProcessingId, QualityId, StoreId } from "./store-catalogue";

export interface StoreFigure {
  value: string;
  caption: string;
  observedAt: string;
  partial: boolean;
}

export interface FabricStoreOverview {
  observedAt: string;
  scope: { tenantId: string; workspaceId: string };
  stores: Partial<Record<StoreId, StoreFigure>>;
  consumption: Partial<Record<ConsumptionId, StoreFigure>>;
  processing: Partial<Record<ProcessingId, StoreFigure>>;
  quality: { score?: StoreFigure; metrics: Partial<Record<QualityId, StoreFigure>> };
}

export type FabricOverviewResult =
  | { status: "loading" | "signed_out" | "denied" }
  | { status: "unavailable"; endpoint: string; detail: string }
  | { status: "ready"; overview: FabricStoreOverview };

/** Only figures supported by context-graph.v1; a bounded page is a lower bound. */
export function overviewFromContextGraph(evidence: {
  observedAt: string;
  truncated: boolean;
  nodes: { type: string }[];
  edges: { relation: string }[];
}, scope: FabricStoreOverview["scope"]): FabricStoreOverview {
  const { observedAt, truncated, nodes, edges } = evidence;
  const figure = (count: number, caption: string): StoreFigure => ({
    value: `${count}${truncated ? "+" : ""}`,
    caption: `${caption}${truncated ? " · lower bound" : ""}`,
    observedAt,
    partial: truncated,
  });
  return {
    observedAt,
    scope,
    stores: {
      "canonical-entities": figure(nodes.length, `${new Set(nodes.map((node) => node.type)).size} entity types`),
      relationships: figure(edges.length, `${new Set(edges.map((edge) => edge.relation)).size} relation types`),
    },
    consumption: {},
    processing: {},
    quality: { metrics: {} },
  };
}
