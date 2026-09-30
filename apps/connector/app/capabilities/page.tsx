"use client";

import { useMemo, useState } from "react";
import { Badge, Button, Panel } from "@spineworkspace/design-system";
import { ConnectorSubpage } from "../../components/subpage";
import { CAPABILITIES } from "../../lib/fixtures";
import { Search } from "lucide-react";

const SOURCE_TONE: Record<string, "primary" | "info" | "neutral" | "success" | "warning"> = {
  connector: "primary",
  mcp: "info",
  plugin: "neutral",
  agent: "success",
  ai: "warning",
  native: "neutral",
};

const FILTERS = ["all", "installed", "connector", "mcp", "agent", "ai", "native"] as const;

export default function CapabilitiesPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const results = useMemo(() => {
    return CAPABILITIES.filter((c) => {
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.source.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      const matchesFilter =
        filter === "all" ? true : filter === "installed" ? c.installed : c.sourceType === filter;
      return matchesQuery && matchesFilter;
    });
  }, [query, filter]);

  const installed = CAPABILITIES.filter((c) => c.installed).length;

  return (
    <ConnectorSubpage
      active="capabilities"
      title="Capabilities"
      description="Individual actions exposed by connectors, MCP servers, agents, and native services. Capabilities are discovered and normalized."
    >
      {/* Stats */}
      <div className="flex flex-wrap gap-4">
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xl font-semibold tabular-nums text-foreground">
            {CAPABILITIES.length}
          </p>
          <p className="text-xs text-muted-foreground">Total</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xl font-semibold tabular-nums text-foreground">{installed}</p>
          <p className="text-xs text-muted-foreground">Installed</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-xl font-semibold tabular-nums text-foreground">
            {CAPABILITIES.length - installed}
          </p>
          <p className="text-xs text-muted-foreground">Available</p>
        </div>
      </div>

      {/* Search + filter */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search capabilities…"
            aria-label="Search capabilities"
            className="h-9 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === f
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-accent/50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map((cap) => (
          <Panel key={cap.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="font-mono text-xs font-medium text-foreground leading-5 break-all">
                {cap.name}
              </p>
              <Badge variant={SOURCE_TONE[cap.sourceType]} className="shrink-0">
                {cap.sourceType}
              </Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{cap.description}</p>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
              <span className="text-xs text-muted-foreground">{cap.source}</span>
              <div className="flex flex-wrap justify-end gap-1">
                {cap.recent && <Badge variant="info">Recent</Badge>}
                {cap.recommended && <Badge variant="primary">Recommended</Badge>}
                <Badge variant={cap.installed ? "success" : "neutral"}>
                  {cap.installed ? "Installed" : "Available"}
                </Badge>
              </div>
            </div>
          </Panel>
        ))}
        {results.length === 0 && (
          <div className="col-span-full py-16 text-center text-sm text-muted-foreground">
            No capabilities match your search.
          </div>
        )}
      </div>
    </ConnectorSubpage>
  );
}
