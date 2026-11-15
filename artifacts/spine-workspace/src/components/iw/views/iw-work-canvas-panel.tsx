"use client";

import * as React from "react";

import {
  InteractiveCanvasSurface,
  type CanvasNode,
} from "@/components/canvas/interactive-canvas-surface";
import { getProjectionOrNull } from "@/lib/projection-registry/registry";
import type { CanvasBlockDefinition } from "@/lib/projection-registry/types";

/**
 * Coda-like context canvas — narrative blocks from the projection manifest plus a spatial
 * surface for linked context (initiatives, decisions, Twin signals). Truth lives in Views;
 * Canvas holds composable context around that truth.
 */
export function IwWorkCanvasPanel({
  spineProjectionId,
  viewId,
  viewLabel,
  viewEntity,
  contextNodes,
}: {
  spineProjectionId: string;
  viewId: string;
  viewLabel: string;
  viewEntity?: string;
  /** Optional hydrated context nodes (from compose / active context); never fabricated as truth. */
  contextNodes?: CanvasNode[];
}) {
  const manifestView = React.useMemo(() => {
    const manifest = getProjectionOrNull(spineProjectionId);
    return (
      manifest?.views.find((v) => v.id === viewId || v.path === viewId) ??
      manifest?.views.find((v) => v.kind === "dashboard") ??
      null
    );
  }, [spineProjectionId, viewId]);

  const blocks: CanvasBlockDefinition[] = manifestView?.canvas ?? [];
  const signals = manifestView?.signals ?? [];
  const nodes = contextNodes ?? [];

  return (
    <section aria-label="Work canvas" className="flex min-h-[360px] flex-col gap-4 px-6 py-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{viewLabel} — context canvas</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Composable context (Coda-style blocks + spatial links). Canonical{" "}
          <span className="font-medium text-foreground">{viewEntity ?? "work"}</span> truth stays in
          the View tab; canvas blocks assemble narrative, signals, and Twin-ready context around it.
        </p>
        <p className="mt-1 text-xs text-muted-foreground" data-testid="iw-canvas-node-count">
          {nodes.length === 0
            ? "No linked context nodes yet — hydrate via Spine compose or Twin"
            : `${nodes.length} context node${nodes.length === 1 ? "" : "s"} on canvas`}
        </p>
      </div>

      {blocks.length > 0 ? (
        <ul className="divide-y divide-border border-y border-border">
          {blocks.map((block) => (
            <li key={block.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              <p className="text-sm font-medium">{block.title}</p>
              <span className="font-mono text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {block.type}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {signals.length > 0 ? (
        <div className="rounded-md border border-border bg-muted/30 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Signals (context)
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
            {signals.map((signal) => (
              <li key={signal}>{signal}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="min-h-[280px] overflow-hidden rounded-md border border-border">
        <InteractiveCanvasSurface
          initialNodes={nodes}
          domain={spineProjectionId}
          title={`${viewLabel} context`}
        />
      </div>
    </section>
  );
}
