"use client";

import { useState } from "react";

import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";

export interface SalesPipelineAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

type PipelineMode = "board" | "list";
type CanonicalStage = "discovery" | "qualified" | "proposal" | "negotiation" | "won" | "lost";

const STAGES: ReadonlyArray<{
  id: CanonicalStage;
  label: string;
  accent: string;
  aliases: readonly string[];
}> = [
  {
    id: "discovery",
    label: "Discovery",
    accent: "#17211B",
    aliases: ["discovery", "prospect", "prospecting"],
  },
  {
    id: "qualified",
    label: "Qualified",
    accent: "#3B6EA8",
    aliases: ["qualified", "qualify", "qualification"],
  },
  { id: "proposal", label: "Proposal", accent: "#7656A8", aliases: ["proposal"] },
  {
    id: "negotiation",
    label: "Negotiation",
    accent: "#B27622",
    aliases: ["negotiation", "negotiate"],
  },
  { id: "won", label: "Won", accent: "#2E7D5B", aliases: ["won", "closed-won", "closed_won"] },
  { id: "lost", label: "Lost", accent: "#9B3A3A", aliases: ["lost", "closed-lost", "closed_lost"] },
];

const NOT_AVAILABLE = "Not available";

function metadataText(entity: AuthorizedSpineEntity, key: string): string | null {
  const value = entity.metadata[key];
  return typeof value === "string" && value.trim() ? value : null;
}

function metadataNumber(entity: AuthorizedSpineEntity, key: string): number | null {
  const value = entity.metadata[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function opportunityStage(entity: AuthorizedSpineEntity): string {
  return (metadataText(entity, "stage") ?? entity.status ?? "").trim().toLowerCase();
}

function canonicalStage(entity: AuthorizedSpineEntity): CanonicalStage | "unmapped" {
  const stage = opportunityStage(entity);
  return STAGES.find((candidate) => candidate.aliases.includes(stage))?.id ?? "unmapped";
}

function ownerName(entity: AuthorizedSpineEntity): string | null {
  const owner = entity.metadata.owner;
  if (typeof owner === "string" && owner.trim()) return owner;
  if (owner && typeof owner === "object" && "name" in owner) {
    const name = (owner as { name?: unknown }).name;
    if (typeof name === "string" && name.trim()) return name;
  }
  return null;
}

function authorizedCurrency(entity: AuthorizedSpineEntity): string | null {
  return (
    (metadataText(entity, "currency") ?? metadataText(entity, "currencyCode"))?.toUpperCase() ??
    null
  );
}

function formatAmount(value: number | null, currency: string | null): string {
  if (value === null || currency === null) return NOT_AVAILABLE;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return NOT_AVAILABLE;
  }
}

function formatProbability(value: number | null): string {
  return value === null || value < 0 || value > 100 ? NOT_AVAILABLE : `${value}%`;
}

function OpportunityButton({
  entity,
  selected,
  onSelect,
}: {
  entity: AuthorizedSpineEntity;
  selected: boolean;
  onSelect: (entityId: string) => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Select ${entity.name}`}
      aria-pressed={selected}
      className="w-full rounded-md border border-border bg-white border-[var(--iw-border)] p-3 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => onSelect(entity.id)}
    >
      <span className="block text-sm font-semibold">{entity.name}</span>
      <span className="mt-1 block text-xs text-muted-foreground">
        {metadataText(entity, "accountName") ?? NOT_AVAILABLE}
      </span>
      <span className="mt-3 flex justify-between gap-3">
        <span className="font-mono text-sm font-semibold">
          {formatAmount(metadataNumber(entity, "amount"), authorizedCurrency(entity))}
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          {formatProbability(metadataNumber(entity, "probability"))}
        </span>
      </span>
      <span className="mt-3 grid grid-cols-2 gap-2 border-t pt-2 text-[11px]">
        <span>
          Owner
          <br />
          {ownerName(entity) ?? NOT_AVAILABLE}
        </span>
        <span>
          Close
          <br />
          {metadataText(entity, "closeDate") ?? NOT_AVAILABLE}
        </span>
      </span>
    </button>
  );
}

function PipelineBoard({
  entities,
  selectedId,
  onSelect,
}: Pick<SalesPipelineAdapterProps, "entities" | "selectedId" | "onSelect">) {
  const grouped = new Map<CanonicalStage | "unmapped", AuthorizedSpineEntity[]>();
  for (const stage of STAGES) grouped.set(stage.id, []);
  grouped.set("unmapped", []);
  for (const entity of entities) grouped.get(canonicalStage(entity))?.push(entity);
  const visible = [
    ...STAGES,
    ...((grouped.get("unmapped")?.length ?? 0) > 0
      ? [{ id: "unmapped" as const, label: "Unmapped", accent: "#68746D", aliases: [] }]
      : []),
  ];
  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid min-w-[980px] grid-flow-col auto-cols-[minmax(184px,1fr)] gap-3">
        {visible.map((stage) => {
          const records = grouped.get(stage.id) ?? [];
          return (
            <section
              key={stage.id}
              role="region"
              aria-label={`${stage.label} stage`}
              className="min-h-[260px] rounded-lg border bg-muted/30 p-2"
            >
              <header className="mb-2 flex items-center justify-between border-b px-1 pb-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: stage.accent }}
                  />
                  {stage.label}
                </h3>
                <span className="font-mono text-xs">{records.length}</span>
              </header>
              <div className="space-y-2">
                {records.length === 0 ? (
                  <p className="rounded-md border border-dashed px-2 py-3 text-xs text-muted-foreground">
                    No authorized opportunities in this stage.
                  </p>
                ) : (
                  records.map((entity) => (
                    <OpportunityButton
                      key={entity.id}
                      entity={entity}
                      selected={selectedId === entity.id}
                      onSelect={onSelect}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function PipelineList({
  entities,
  selectedId,
  onSelect,
}: Pick<SalesPipelineAdapterProps, "entities" | "selectedId" | "onSelect">) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="bg-muted/60">
          <tr>
            <th className="p-3">Opportunity</th>
            <th>Stage</th>
            <th>Amount</th>
            <th>Probability</th>
            <th>Owner</th>
            <th>Close</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {entities.map((entity) => (
            <tr key={entity.id}>
              <td>
                <button
                  type="button"
                  aria-label={`Select ${entity.name}`}
                  aria-pressed={selectedId === entity.id}
                  className="w-full p-3 text-left font-medium focus-visible:ring-2"
                  onClick={() => onSelect(entity.id)}
                >
                  {entity.name}
                </button>
              </td>
              <td className="capitalize">{opportunityStage(entity) || NOT_AVAILABLE}</td>
              <td>{formatAmount(metadataNumber(entity, "amount"), authorizedCurrency(entity))}</td>
              <td>{formatProbability(metadataNumber(entity, "probability"))}</td>
              <td>{ownerName(entity) ?? NOT_AVAILABLE}</td>
              <td>{metadataText(entity, "closeDate") ?? NOT_AVAILABLE}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ContinuityRail({
  entities,
  signals,
  selectedId,
  provenance,
  now,
}: Omit<SalesPipelineAdapterProps, "onSelect">) {
  const selected = entities.find((entity) => entity.id === selectedId) ?? null;
  const visibleSignals = signals.filter((signal) => {
    const target = selected ? [selected] : entities;
    return target.some(
      (entity) => entity.id === signal.entity_id && entity.entity_type === signal.entity_type
    );
  });
  const readAt = Date.parse(provenance.spine_read_at);
  const stale = !Number.isFinite(readAt) || now.getTime() - readAt > 60 * 60 * 1000;
  return (
    <aside
      aria-label="Pipeline continuity"
      className="grid gap-3 border-l-4 bg-muted/30 p-4 md:grid-cols-3"
    >
      <div>
        <p className="text-xs font-semibold uppercase">Selected truth</p>
        <p className="mt-2 text-sm">
          {selected?.name ?? "Select an authorized opportunity to focus its evidence."}
        </p>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase">Authorized signals</p>
        {visibleSignals.length === 0 ? (
          <p className="mt-2 text-sm">No authorized signals were returned.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {visibleSignals.map((signal) => (
              <li key={signal.id} className="rounded-md border bg-white border-[var(--iw-border)] p-2">
                <p className="text-sm font-medium">{signal.title}</p>
                <p className="text-xs">{signal.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase">Read continuity</p>
        <p className="mt-2 text-sm font-medium">{stale ? "Stale" : "Current"}</p>
        <time className="text-xs" dateTime={provenance.spine_read_at}>
          {provenance.spine_read_at}
        </time>
      </div>
    </aside>
  );
}

export function SalesPipelineAdapter(props: SalesPipelineAdapterProps) {
  const [mode, setMode] = useState<PipelineMode>("board");
  const opportunities = props.entities.filter(
    (entity) =>
      entity.entity_type.toLowerCase() === "opportunity" ||
      entity.entity_type.toLowerCase() === "deal"
  );
  if (props.entities.length === 0)
    return (
      <div
        role="status"
        aria-label="Empty Sales pipeline"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized opportunities were returned for this pipeline.
      </div>
    );
  if (opportunities.length !== props.entities.length)
    return (
      <div
        role="status"
        aria-label="Sales pipeline unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only valid opportunity records for this pipeline.
      </div>
    );
  return (
    <div className="space-y-4" data-authorized-record-count={opportunities.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Pipeline truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{opportunities.length}</span> authorized{" "}
            {opportunities.length === 1 ? "record" : "records"}
          </p>
        </div>
        <div
          role="group"
          aria-label="Pipeline display"
          className="inline-flex rounded-md border p-1"
        >
          {(["board", "list"] as const).map((candidate) => (
            <button
              key={candidate}
              type="button"
              aria-pressed={mode === candidate}
              className="rounded-sm px-3 py-1.5 text-xs capitalize aria-pressed:bg-foreground aria-pressed:text-background"
              onClick={() => setMode(candidate)}
            >
              {candidate}
            </button>
          ))}
        </div>
      </div>
      {mode === "board" ? (
        <PipelineBoard
          entities={opportunities}
          selectedId={props.selectedId}
          onSelect={props.onSelect}
        />
      ) : (
        <PipelineList
          entities={opportunities}
          selectedId={props.selectedId}
          onSelect={props.onSelect}
        />
      )}
      <ContinuityRail
        entities={opportunities}
        signals={props.signals}
        provenance={props.provenance}
        selectedId={props.selectedId}
        now={props.now}
      />
    </div>
  );
}
