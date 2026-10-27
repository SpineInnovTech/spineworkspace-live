/**
 * Derive InteractiveCanvasSurface nodes from an authorized projection payload.
 * Never fabricates demo nodes — empty entities yield an empty canvas.
 */

import type { CanvasNode } from "@/components/canvas/interactive-canvas-surface";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";

type EntityLike = {
  id: string;
  name?: string;
  entity_type?: string;
  status?: string | null;
  description?: string | null;
};

function statusFromEntity(status: string | null | undefined): CanvasNode["status"] {
  if (!status) return "active";
  const s = status.toLowerCase();
  if (s.includes("risk") || s.includes("breach") || s.includes("fail") || s.includes("attention")) return "at-risk";
  if (s.includes("complete") || s.includes("done") || s.includes("resolved")) return "completed";
  if (s.includes("draft") || s.includes("pending")) return "draft";
  return "active";
}

function typeFromEntity(entityType: string | undefined): CanvasNode["type"] {
  const t = (entityType ?? "").toLowerCase();
  if (t.includes("signal") || t.includes("insight")) return "insight";
  if (t.includes("decision") || t.includes("approval")) return "decision";
  if (t.includes("task") || t.includes("work") || t.includes("ticket")) return "task";
  if (t.includes("initiative") || t.includes("goal") || t.includes("campaign")) return "initiative";
  return "entity";
}

/** Layout entities in a simple grid so the canvas is readable without overlap. */
export function canvasNodesFromPayload(
  payload: AuthorizedProjectionPayload | null | undefined,
  options: { entityHint?: string; limit?: number } = {}
): CanvasNode[] {
  if (!payload?.workbench?.entities) return [];

  const limit = options.limit ?? 24;
  const hint = options.entityHint?.toLowerCase();
  const buckets = Object.entries(payload.workbench.entities);
  const preferred = hint
    ? buckets.filter(([type]) => type.toLowerCase() === hint)
    : [];
  const ordered = preferred.length > 0 ? preferred : buckets;

  const flat: EntityLike[] = [];
  for (const [, records] of ordered) {
    for (const record of records ?? []) {
      if (!record || typeof record !== "object") continue;
      const id = typeof record.id === "string" ? record.id : null;
      if (!id) continue;
      flat.push({
        id,
        name: typeof record.name === "string" ? record.name : id,
        entity_type:
          typeof record.entity_type === "string" ? record.entity_type : undefined,
        status: typeof record.status === "string" ? record.status : null,
        description:
          typeof (record as unknown as { description?: unknown }).description === "string"
            ? (record as unknown as { description: string }).description
            : null,
      });
      if (flat.length >= limit) break;
    }
    if (flat.length >= limit) break;
  }

  const cols = 3;
  const xGap = 320;
  const yGap = 240;
  const originX = 64;
  const originY = 64;

  const relationshipTargets = new Map<string, string[]>();
  const readableIds = new Set(flat.map(entity => entity.id));
  for (const rel of payload.workbench.relationships ?? []) {
    const source =
      typeof rel.source_entity_id === "string"
        ? rel.source_entity_id
        : typeof (rel as unknown as { source_id?: string }).source_id === "string"
        ? (rel as unknown as { source_id: string }).source_id
        : typeof (rel as unknown as { from?: string }).from === "string"
          ? (rel as unknown as { from: string }).from
          : null;
    const target =
      typeof rel.target_entity_id === "string"
        ? rel.target_entity_id
        : typeof (rel as unknown as { target_id?: string }).target_id === "string"
        ? (rel as unknown as { target_id: string }).target_id
        : typeof (rel as unknown as { to?: string }).to === "string"
          ? (rel as unknown as { to: string }).to
          : null;
    if (!source || !target || !readableIds.has(source) || !readableIds.has(target)) continue;
    const list = relationshipTargets.get(source) ?? [];
    if (!list.includes(target)) list.push(target);
    relationshipTargets.set(source, list);
  }

  return flat.map((entity, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    return {
      id: entity.id,
      type: typeFromEntity(entity.entity_type),
      title: entity.name ?? entity.id,
      description: entity.description ?? entity.entity_type ?? "Authorized Spine entity",
      x: originX + col * xGap,
      y: originY + row * yGap,
      status: statusFromEntity(entity.status),
      tags: entity.entity_type ? [entity.entity_type] : undefined,
      entityRef: entity.id,
      connections: relationshipTargets.get(entity.id),
    } satisfies CanvasNode;
  });
}

import type { CanvasContextEnvelope } from "@spineworkspace/contracts";

/**
 * Derive InteractiveCanvasSurface nodes directly from an authorized CanvasContextEnvelope.
 * Visualizes multimodal documents, vision images, KPIs, signals, active work DAG, and decisions.
 */
export function canvasNodesFromContextEnvelope(
  envelope: CanvasContextEnvelope | null | undefined
): CanvasNode[] {
  if (!envelope?.nodes || envelope.nodes.length === 0) return [];

  const edges = envelope.edges ?? [];
  const edgeMap = new Map<string, string[]>();
  for (const edge of edges) {
    if (!edge.sourceId || !edge.targetId) continue;
    const current = edgeMap.get(edge.sourceId) ?? [];
    current.push(edge.targetId);
    edgeMap.set(edge.sourceId, current);
  }

  return envelope.nodes.map((node) => {
    let nodeType: CanvasNode["type"] = "entity";
    if (node.nodeType === "kpi" || node.nodeType === "signal") {
      nodeType = "insight";
    } else if (node.nodeType === "work") {
      nodeType = "task";
    } else if (node.nodeType === "decision") {
      nodeType = "decision";
    }

    const tags: string[] = [node.nodeType];
    if (node.badge?.label) {
      tags.push(node.badge.label);
    }
    if (node.linkedObjectId) {
      tags.push(node.linkedObjectId);
    }

    return {
      id: node.id,
      type: nodeType,
      title: node.title,
      description: node.subtitle ?? (node.jsonbPayload?.description as string) ?? node.title,
      x: node.position.x,
      y: node.position.y,
      status: statusFromEntity(node.status),
      tags,
      entityRef: node.id,
      connections: edgeMap.get(node.id),
    } satisfies CanvasNode;
  });
}
