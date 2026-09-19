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
  formatShortDate,
  metadataDate,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface KnowledgeDocumentsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Document records render verbatim — type, category, status, owner, and
// updated date are independent authorized fields. No staleness verdict is
// inferred from dates and no document is opened or fetched by this surface.
export function KnowledgeDocumentsAdapter(props: KnowledgeDocumentsAdapterProps) {
  const documents = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "document"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty knowledge documents"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized document records were returned for this view.
      </div>
    );
  }
  if (documents.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Knowledge documents unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only document records for this view.
      </div>
    );
  }

  const withoutStatus = documents.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={documents.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Document evidence</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{documents.length}</span> authorized{" "}
            {documents.length === 1 ? "document" : "documents"}
            {withoutStatus > 0 ? ` · ${withoutStatus} without a status` : ""}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-140 text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Document</th>
              <th className="p-3">Type</th>
              <th className="p-3">Category</th>
              <th className="p-3">Status</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Updated</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {documents.map((entity) => {
              const updatedAt = metadataDate(entity, "updated_at", "last_updated");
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
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "type", "doc_type", "file_type")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {metadataText(entity, "category", "department")?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">
                    {(entity.status ?? metadataText(entity, "status"))?.replace(/_/g, " ") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "owner", "author", "updated_by") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs">
                    {updatedAt !== null ? formatShortDate(updatedAt) : NOT_AVAILABLE}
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
        label="Documents continuity"
        entities={documents}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
