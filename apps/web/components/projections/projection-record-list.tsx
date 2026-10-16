"use client";

import { useMemo } from "react";

import { canvasNodesFromPayload } from "@/components/projections/canvas-nodes-from-payload";
import { useProjectionPayload } from "@/lib/hooks/use-hydrate-projection";

/** Structured records from the authorized projection. Empty when none are authorized. */
export function ProjectionRecordList({ label }: { label: string }) {
  const payload = useProjectionPayload();
  const records = useMemo(() => canvasNodesFromPayload(payload, { limit: 12 }), [payload]);

  return (
    <section aria-label={label} className="px-6 py-6" data-testid="projection-record-list">
      <h2 className="text-lg font-semibold tracking-tight">{label}</h2>
      {records.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No data yet. This view is ready and fills from Spine Fabric.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {records.map((record) => (
            <li key={record.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
              <span>{record.title}</span>
              <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                {record.type}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
