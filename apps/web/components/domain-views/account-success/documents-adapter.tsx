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

export interface DocumentsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

export function DocumentsAdapter(props: DocumentsAdapterProps) {
  const documents = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "document"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty documents" className="rounded-lg border p-4 text-sm">
        No authorized documents were returned for this view.
      </div>
    );
  }
  if (documents.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Documents unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only document records for this view.
      </div>
    );
  }

  const ordered = [...documents].sort((a, b) => a.name.localeCompare(b.name));
  const missingSource = documents.filter(
    (entity) => metadataText(entity, "source", "origin", "source_tool") === null
  ).length;
  const missingOwner = documents.filter(
    (entity) =>
      metadataText(entity, "uploaded_by", "uploadedBy", "author", "owner") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={documents.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Artifact truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{documents.length}</span> authorized{" "}
            {documents.length === 1 ? "document" : "documents"}
            {missingSource > 0 && ` · ${missingSource} without a source`}
            {missingOwner > 0 && ` · ${missingOwner} without an owner`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Document</th>
            <th className="pb-2 font-medium">Type</th>
            <th className="pb-2 font-medium">Version</th>
            <th className="pb-2 font-medium">Source</th>
            <th className="pb-2 font-medium">Owner</th>
            <th className="pb-2 font-medium">Updated</th>
            <th className="pb-2 font-medium">Linked</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((entity) => {
            const linked = [
              metadataText(entity, "account_name", "accountName", "account"),
              metadataText(entity, "project_name", "projectName", "project"),
              metadataText(entity, "space"),
            ]
              .filter((value): value is string => typeof value === "string")
              .join(" · ");
            const updated = metadataDate(
              entity,
              "updated_at_source",
              "uploaded_at",
              "uploadedAt",
              "shared_at",
              "sharedAt",
              "modified_at"
            );
            const version = metadataText(entity, "version", "revision");
            const signals = signalsForEntity(entity, props.signals);
            return (
              <tr key={entity.id} className="border-b last:border-0">
                <td className="py-2 pr-2 font-medium">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "type", "document_type", "file_type", "format") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2 font-mono">{version ?? NOT_AVAILABLE}</td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "source", "origin", "source_tool") ?? NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "uploaded_by", "uploadedBy", "author", "owner") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {updated ? formatShortDate(updated) : NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">{linked || NOT_AVAILABLE}</td>
                <td className="py-2">
                  <SignalPill signals={signals} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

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
