"use client";

import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";

import {
  ContinuityRail,
  NOT_AVAILABLE,
  SignalPill,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface ProductFeedbackAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Feedback records render verbatim — title, category/type, author, and
// rating are independent authorized fields. Sentiment, demand severity, or
// prioritization are never inferred from rating or category.
export function ProductFeedbackAdapter(props: ProductFeedbackAdapterProps) {
  const records = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "feedback"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty feedback" className="rounded-lg border p-4 text-sm">
        No authorized feedback records were returned for this view.
      </div>
    );
  }
  if (records.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Feedback unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only feedback records for this view.
      </div>
    );
  }

  const withoutAuthor = records.filter(
    (entity) => metadataText(entity, "author", "submitted_by", "user") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={records.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Feedback evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{records.length}</span> authorized{" "}
            {records.length === 1 ? "record" : "records"}
            {withoutAuthor > 0 ? ` · ${withoutAuthor} without an author` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Feedback</th>
              <th className="p-3">Category</th>
              <th className="p-3">Type</th>
              <th className="p-3">Author</th>
              <th className="p-3">Rating</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {records.map((entity) => {
              const rating = metadataNumber(entity, "rating", "score");
              return (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {metadataText(entity, "body", "description", "summary") ?? NOT_AVAILABLE}
                    </div>
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "category")?.replace(/_/g, " ") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "type", "feedback_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "author", "submitted_by", "user") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono text-xs">
                    {rating !== null ? rating : NOT_AVAILABLE}
                  </td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ContinuityRail
        label="Feedback continuity"
        entities={records}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
