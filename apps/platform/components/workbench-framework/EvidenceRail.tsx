"use client";

import { useMemo, useState } from "react";
import { Panel, Badge } from "@spineworkspace/design-system/primitives";

export type EvidenceVerification = "mock-validated" | "production-verified";

export interface EvidenceItem {
  id: string;
  source: string;
  type: string;
  timestamp: string;
  summary: string;
  verified: EvidenceVerification;
  contractName?: string;
}

export interface EvidenceRailProps {
  evidence: EvidenceItem[];
  title?: string;
}

/** Evidence rail distinguishing mock-validated vs production-verified reads. */
export function EvidenceRail({ evidence, title = "Evidence rail" }: EvidenceRailProps) {
  const [filter, setFilter] = useState<"all" | EvidenceVerification>("all");
  const filtered = useMemo(
    () => (filter === "all" ? evidence : evidence.filter((item) => item.verified === filter)),
    [evidence, filter]
  );
  const mockCount = evidence.filter((item) => item.verified === "mock-validated").length;
  const prodCount = evidence.filter((item) => item.verified === "production-verified").length;

  return (
    <Panel title={title} description={`${filtered.length} of ${evidence.length} items shown`}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")} label={`All (${evidence.length})`} />
          <FilterChip
            active={filter === "mock-validated"}
            onClick={() => setFilter("mock-validated")}
            label={`Mock-validated (${mockCount})`}
          />
          <FilterChip
            active={filter === "production-verified"}
            onClick={() => setFilter("production-verified")}
            label={`Production-verified (${prodCount})`}
          />
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
            No evidence items for this filter.
          </p>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => (
              <div key={item.id} className="flex flex-wrap items-start gap-3 rounded-lg border border-border p-3">
                <Badge variant={item.verified === "production-verified" ? "success" : "info"}>
                  {item.verified === "production-verified" ? "Prod" : "Mock"}
                </Badge>
                {item.contractName ? <Badge variant="outline">{item.contractName}</Badge> : null}
                <Badge variant="neutral">{item.source}</Badge>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium break-words">{item.summary}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.type} · {item.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-md bg-primary px-3 py-1 text-sm text-primary-foreground"
          : "rounded-md bg-muted px-3 py-1 text-sm text-foreground"
      }
    >
      {label}
    </button>
  );
}
