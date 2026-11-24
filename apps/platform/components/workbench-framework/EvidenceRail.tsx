"use client";

import { Panel, Badge, Tabs, TabsList, TabsTrigger, TabsContent } from "@spineworkspace/design-system/primitives";

export interface EvidenceItem {
  id: string;
  source: string;
  type: string;
  timestamp: string;
  summary: string;
  verified: "mock-validated" | "production-verified";
  contractName?: string;
}

export interface EvidenceRailProps {
  evidence: EvidenceItem[];
  title?: string;
  filter?: "all" | "mock-validated" | "production-verified";
}

export function EvidenceRail({ evidence, title = "Evidence Rail", filter = "all" }: EvidenceRailProps) {
  const filtered = filter === "all"
    ? evidence
    : evidence.filter(e => e.verified === filter);

  return (
    <Panel title={title} description={`${filtered.length} evidence items ${filter !== "all" ? `(${filter})` : ""}`}>
      <div className="space-y-2">
        <div className="flex gap-2 mb-4">
          <button
            className={`px-3 py-1 rounded text-sm ${filter === "all" ? "bg-primary text-primary-foreground" : "bg-gray-100"}`}
            onClick={() => {}}
          >
            All ({evidence.length})
          </button>
          <button
            className={`px-3 py-1 rounded text-sm ${filter === "mock-validated" ? "bg-primary text-primary-foreground" : "bg-gray-100"}`}
            onClick={() => {}}
          >
            Mock-Validated ({evidence.filter(e => e.verified === "mock-validated").length})
          </button>
          <button
            className={`px-3 py-1 rounded text-sm ${filter === "production-verified" ? "bg-primary text-primary-foreground" : "bg-gray-100"}`}
            onClick={() => {}}
          >
            Production-Verified ({evidence.filter(e => e.verified === "production-verified").length})
          </button>
        </div>

        <div className="space-y-2">
          {filtered.map((item, i) => (
            <div key={i} className="flex items-start gap-4 p-3 border rounded-lg">
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`px-2 py-1 rounded text-xs ${
                  item.verified === "mock-validated"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-green-100 text-green-800"
                }`}>
                  {item.verified === "mock-validated" ? "Mock" : "Prod"}
                </span>
                {item.contractName && (
                  <Badge variant="outline" className="text-xs">{item.contractName}</Badge>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{item.source}</Badge>
                  <Badge variant="outline" className="text-xs">{item.type}</Badge>
                </div>
                <p className="text-sm mt-1">{item.summary}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.timestamp}</p>
              </div>
            ))}
          {filtered.length === 0 && (
            <p className="text-muted-foreground text-center py-8">
              No evidence items {filter !== "all" ? `(${filter})` : ""}
            </p>
          )}
        </div>
      </div>
    </Panel>
  );
}