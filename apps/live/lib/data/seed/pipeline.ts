import type { PipelineRun, PipelineStageId } from "../types";

export const pipelineStageOrder: { id: PipelineStageId; label: string }[] = [
  { id: "connect", label: "Connect" },
  { id: "authorize", label: "Authorize" },
  { id: "discover", label: "Discover" },
  { id: "ingest", label: "Ingest" },
  { id: "normalize", label: "Normalize" },
  { id: "resolve", label: "Resolve" },
  { id: "promote", label: "Promote" },
  { id: "hydrate", label: "Hydrate" },
];

const stageDetail: Record<PipelineStageId, string> = {
  connect: "Connector handshake established.",
  authorize: "Scopes granted and credentials vaulted.",
  discover: "Schema and object inventory discovered.",
  ingest: "Raw records streamed into staging.",
  normalize: "Fields mapped to canonical schema.",
  resolve: "Entities resolved against existing Spine records.",
  promote: "Resolved records promoted to the Adaptive Spine.",
  hydrate: "Workbench and Twin surfaces hydrated with live context.",
};

export function buildPipelineRun(
  connectionId: string,
  connectorId: string,
  completedThroughIndex: number,
): PipelineRun {
  const stages = pipelineStageOrder.map((s, i) => {
    const status = i < completedThroughIndex ? "complete" : i === completedThroughIndex ? "active" : "pending";
    return {
      id: s.id,
      label: s.label,
      status: status as "complete" | "active" | "pending",
      detail: stageDetail[s.id],
      startedAt: i <= completedThroughIndex ? "2026-07-12T07:40:00Z" : null,
      completedAt: i < completedThroughIndex ? "2026-07-12T07:52:00Z" : null,
      recordCount: i < completedThroughIndex ? Math.round(1200 / (i + 1)) : undefined,
    };
  });

  return {
    id: `run_${connectionId}`,
    connectionId,
    connectorId,
    stages,
    startedAt: "2026-07-12T07:38:00Z",
    overallStatus: completedThroughIndex >= pipelineStageOrder.length ? "complete" : "running",
  };
}

export const seedPipelineRuns: PipelineRun[] = [
  buildPipelineRun("cxn_slack", "conn_slack", 8),
  buildPipelineRun("cxn_salesforce", "conn_salesforce", 5),
  buildPipelineRun("cxn_zendesk", "conn_zendesk", 2),
];
