"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Check } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { getConnectorLogo } from "@/lib/connector-logos";
import type { Connector, ConnectorCategory } from "@/lib/types";

const categories: Array<"All" | ConnectorCategory> = [
  "All",
  "MCP",
  "CRM",
  "Messaging",
  "Dev Tools",
  "Storage",
  "Finance",
  "Productivity",
  "Data",
  "Support",
];

export function ConnectorCatalog() {
  const [allConnectors, setAllConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ConnectorCategory>("All");

  useEffect(() => {
    fetch("/api/v1/connectors", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((body) => {
        const rows = Array.isArray(body.data) ? body.data : [];
        setAllConnectors(
          rows.map((row: Record<string, unknown>) => ({
            id: row.connector_id ?? row.id ?? "",
            name: row.name ?? row.key ?? "",
            category: (row.category ?? "Data") as ConnectorCategory,
            type: row.auth_type ?? "api_key",
            state: row.status === "active" ? "available" : (row.status ?? "available"),
            origin: null,
            mcp: false,
          }))
        );
      })
      .catch(() => setAllConnectors([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allConnectors.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, category, allConnectors]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-9 w-full max-w-xs items-center gap-2 rounded-md border border-border bg-card px-2.5">
          <Search className="size-3.5 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search connectors…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search connectors"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                category === cat
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          Loading connectors...
        </p>
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No connectors match your filters.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((connector) => (
            <ConnectorCard key={connector.id} connector={connector} />
          ))}
        </div>
      )}
    </div>
  );
}

function ConnectorCard({ connector }: { connector: Connector }) {
  const [connected, setConnected] = useState(connector.state === "connected");

  return (
    <div className="flex flex-col rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        {getConnectorLogo(connector.name) ? (
          <img
            src={getConnectorLogo(connector.name)!}
            alt={connector.name}
            className="h-6 w-6 object-contain rounded"
            loading="lazy"
            crossOrigin="anonymous"
          />
        ) : (
          <BrandLogo id={connector.id} name={connector.name} />
        )}
        {connector.mcp && (
          <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            MCP
          </span>
        )}
      </div>
      <h3 className="mt-3 text-sm font-medium flex items-center gap-2">
        {getConnectorLogo(connector.name) && (
          <img
            src={getConnectorLogo(connector.name)!}
            alt=""
            className="h-4 w-4 object-contain rounded"
            loading="lazy"
            crossOrigin="anonymous"
          />
        )}
        {connector.name}
      </h3>
      <p className="mt-0.5 flex-1 text-xs text-muted-foreground">
        {connector.category}
        {connector.origin ? ` · ${connector.origin.replace(/_/g, " ")}` : ""}
      </p>
      <button
        type="button"
        onClick={() => setConnected((v) => !v)}
        className={`mt-3 flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
          connected
            ? "border border-success/40 bg-success/10 text-success"
            : "bg-primary text-primary-foreground hover:opacity-90"
        }`}
      >
        {connected ? (
          <>
            <Check className="size-3.5" />
            Connected
          </>
        ) : (
          "Connect"
        )}
      </button>
    </div>
  );
}
