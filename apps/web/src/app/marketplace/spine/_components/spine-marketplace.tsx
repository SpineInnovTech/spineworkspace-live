"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Brain,
  Cable,
  CheckCircle2,
  CircleDashed,
  Code2,
  Database,
  Filter,
  Loader2,
  LockKeyhole,
  Network,
  Plug,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { filterMarketplaceConnectors } from "@/lib/marketplace/catalog";
import type {
  MarketplaceConnector,
  MarketplaceConnectorKind,
  MarketplaceConnectorStatus,
} from "@/lib/marketplace/catalog-types";
import type { AppInstall, MarketplaceApp, SpineConnection } from "@/lib/spine/spine-store.server";

interface Props {
  apps: MarketplaceApp[];
  connectors: MarketplaceConnector[];
  connections: SpineConnection[];
  installs: AppInstall[];
  loadError: string | null;
}

type KindFilter = MarketplaceConnectorKind | "all";
type StatusFilter = MarketplaceConnectorStatus | "all";

export function SpineMarketplace({ apps, connectors, connections, installs, loadError }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activatingApp, setActivatingApp] = useState<string | null>(null);
  const [activatingConnector, setActivatingConnector] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(loadError);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  const connectionByConnector = useMemo(() => {
    const map = new Map<string, SpineConnection>();
    for (const connection of connections) map.set(connection.connector_id, connection);
    return map;
  }, [connections]);

  const categories = useMemo(
    () => [...new Set(connectors.map((connector) => connector.category))].sort(),
    [connectors]
  );

  const visibleConnectors = useMemo(
    () =>
      filterMarketplaceConnectors(connectors, {
        query,
        kind,
        category,
        status,
      }),
    [category, connectors, kind, query, status]
  );

  const availableCount = connectors.filter((connector) => connector.status === "available").length;
  const previewCount = connectors.length - availableCount;
  const connectedCount = connections.filter(
    (connection) => connection.status === "connected"
  ).length;
  const hasFilters = query !== "" || kind !== "all" || category !== "all" || status !== "all";

  function resetFilters() {
    setQuery("");
    setKind("all");
    setCategory("all");
    setStatus("all");
  }

  async function activateApp(appId: string) {
    setError(null);
    setActivatingApp(appId);
    try {
      const response = await fetch("/api/marketplace/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Activation failed");
      if (data.next) {
        router.push(data.next);
        return;
      }
      startTransition(() => router.refresh());
    } catch (activationError) {
      setError(activationError instanceof Error ? activationError.message : "Activation failed");
    } finally {
      setActivatingApp(null);
    }
  }

  async function activateConnector(connector: MarketplaceConnector) {
    if (connector.status !== "available") return;

    setError(null);
    setActivatingConnector(connector.id);
    try {
      const response = await fetch("/api/marketplace/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectorId: connector.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Activation failed");
      startTransition(() => router.refresh());
    } catch (activationError) {
      setError(activationError instanceof Error ? activationError.message : "Activation failed");
    } finally {
      setActivatingConnector(null);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <header className="border-b border-border pb-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Network className="h-4 w-4" />
                Connector Marketplace
              </div>
              <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Connect every system to operational continuity.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground text-pretty">
                Discover connectors already implemented in the SpineWorkspace codebase. Published
                connectors can be activated now; code-backed connectors still completing governance
                and release checks are clearly marked as preview.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-5 border-l border-border pl-6 text-sm">
              <Metric value={connectors.length} label="Catalog" />
              <Metric value={availableCount} label="Available" />
              <Metric value={connectedCount} label="Connected" />
            </div>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-foreground"
          >
            <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-medium">Live marketplace state is partially unavailable.</p>
              <p className="mt-0.5 text-muted-foreground">{error}</p>
            </div>
          </div>
        )}

        <section aria-labelledby="iw-packages" className="py-10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 id="iw-packages" className="text-lg font-semibold">
                SpineWorkspace packages
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Start with the whole continuity layer, or connect individual systems below.
              </p>
            </div>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <ShieldCheck className="h-4 w-4" /> Provider-owned credentials
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {apps.map((app) => {
              const toolCount = Array.isArray(app.tools) ? app.tools.length : 0;
              const requiresApproval =
                (app.manifest as { governance?: { requiresApproval?: boolean } })?.governance
                  ?.requiresApproval === true;
              const busy = activatingApp === app.id;
              const install = installs.find((item) => item.marketplace_app_id === app.id);
              const isActive = install?.status === "installed";
              const isActivating = install?.status === "pending";

              return (
                <article
                  key={app.id}
                  className="flex min-h-64 flex-col border border-border bg-card p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center border border-primary/20 bg-primary/10 text-primary">
                      {app.id === "iw-spine-network" ? (
                        <Network className="h-5 w-5" />
                      ) : (
                        <Cable className="h-5 w-5" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">v{app.version ?? "1.0.0"}</span>
                  </div>
                  <div className="mt-5 flex-1">
                    <h3 className="text-lg font-semibold">{app.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {app.description}
                    </p>
                  </div>
                  <div className="my-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Plug className="h-3.5 w-3.5" />
                      {toolCount > 0 ? `${toolCount} tools` : "Continuity package"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {requiresApproval ? "Governed approval" : "Audited activation"}
                    </span>
                    {app.onboarding_trigger && (
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" /> Starts onboarding
                      </span>
                    )}
                  </div>
                  {isActive ? (
                    <div className="inline-flex items-center justify-center gap-2 border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary">
                      <CheckCircle2 className="h-4 w-4" /> Workspace active
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => activateApp(app.id)}
                      disabled={busy || isPending}
                      className="inline-flex items-center justify-center gap-2 bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                      {busy
                        ? "Activating…"
                        : isActivating
                          ? "Resume onboarding"
                          : "Activate workspace"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="connector-catalog" className="border-t border-border pt-10">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <h2 id="connector-catalog" className="text-lg font-semibold">
                Connector catalog
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {availableCount} published, {previewCount} in preview. Availability is derived from
                the Spine registry, not inferred from UI presence.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5" /> Spine-published
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Code2 className="h-3.5 w-3.5" /> Code-backed
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <LockKeyhole className="h-3.5 w-3.5" /> Governed activation
              </span>
            </div>
          </div>

          <div className="mt-6 border border-border bg-card p-3">
            <div className="grid gap-3 lg:grid-cols-[minmax(260px,1fr)_180px_220px_160px_auto]">
              <label className="relative block">
                <span className="sr-only">Search connectors</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search systems, teams, entities, or tools"
                  className="h-10 w-full border border-border bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
                />
              </label>

              <FilterSelect
                label="Kind"
                value={kind}
                onChange={(value) => setKind(value as KindFilter)}
                options={[
                  ["all", "All kinds"],
                  ["operational", "Operational"],
                  ["cognitive", "Cognitive"],
                ]}
              />

              <FilterSelect
                label="Category"
                value={category}
                onChange={setCategory}
                options={[["all", "All categories"], ...categories.map((item) => [item, item])]}
              />

              <FilterSelect
                label="Status"
                value={status}
                onChange={(value) => setStatus(value as StatusFilter)}
                options={[
                  ["all", "All states"],
                  ["available", "Available"],
                  ["preview", "Preview"],
                ]}
              />

              <button
                type="button"
                onClick={resetFilters}
                disabled={!hasFilters}
                className="inline-flex h-10 items-center justify-center gap-2 border border-border px-3 text-sm font-medium transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X className="h-4 w-4" /> Reset
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 text-sm">
            <p className="text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">{visibleConnectors.length}</span> of{" "}
              {connectors.length} connectors
            </p>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </div>

          {visibleConnectors.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 border-l border-t border-border md:grid-cols-2 xl:grid-cols-3">
              {visibleConnectors.map((connector) => {
                const connection = connectionByConnector.get(connector.id);
                const busy = activatingConnector === connector.id;
                const isConnected = connection?.status === "connected";
                const isRequested = Boolean(connection) && !isConnected;

                return (
                  <article
                    key={connector.id}
                    className="flex min-h-72 flex-col border-b border-r border-border bg-card p-5 transition-colors hover:bg-muted/20"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-10 w-10 items-center justify-center border border-border bg-background text-sm font-semibold text-foreground">
                        {connector.kind === "cognitive" ? (
                          <Brain className="h-4 w-4" />
                        ) : (
                          connector.name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <ConnectorStatus
                        publicationStatus={connector.status}
                        connectionStatus={connection?.status}
                      />
                    </div>

                    <div className="mt-4 flex-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{connector.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{connector.authType === "oauth" ? "OAuth" : "API key"}</span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold">{connector.name}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                        {connector.description}
                      </p>
                    </div>

                    <div className="mt-5 min-h-9 text-xs text-muted-foreground">
                      {connector.departments.length > 0 ? (
                        <p>
                          Used by {connector.departments.slice(0, 3).join(", ")}
                          {connector.departments.length > 3
                            ? ` +${connector.departments.length - 3}`
                            : ""}
                        </p>
                      ) : connector.mcpTools.length > 0 ? (
                        <p>{connector.mcpTools.length} governed capabilities</p>
                      ) : (
                        <p>Operational projection metadata pending</p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-border pt-4">
                      {isConnected ? (
                        <div className="inline-flex h-9 w-full items-center justify-center gap-2 border border-primary/30 bg-primary/10 px-3 text-sm font-medium text-primary">
                          <CheckCircle2 className="h-4 w-4" /> Connected
                        </div>
                      ) : isRequested ? (
                        <div className="inline-flex h-9 w-full items-center justify-center gap-2 border border-border px-3 text-sm font-medium text-muted-foreground">
                          <CircleDashed className="h-4 w-4" /> Requested
                        </div>
                      ) : connector.status === "preview" ? (
                        <div className="inline-flex h-9 w-full items-center justify-center gap-2 border border-border bg-muted/20 px-3 text-sm font-medium text-muted-foreground">
                          <Code2 className="h-4 w-4" /> Preview in codebase
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => activateConnector(connector)}
                          disabled={busy || isPending}
                          className="inline-flex h-9 w-full items-center justify-center gap-2 border border-border px-3 text-sm font-medium transition-colors hover:border-primary/60 hover:text-primary disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Plug className="h-4 w-4" />
                          )}
                          {busy ? "Requesting…" : "Connect"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 border border-border bg-card px-6 py-14 text-center">
              <Search className="mx-auto h-5 w-5 text-muted-foreground" />
              <h3 className="mt-3 font-semibold">No connectors match these filters.</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Reset the catalog filters or search for another system.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 border border-border px-4 py-2 text-sm font-medium hover:border-primary/60 hover:text-primary"
              >
                <X className="h-4 w-4" /> Reset filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Metric({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[][];
}) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-primary"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function ConnectorStatus({
  publicationStatus,
  connectionStatus,
}: {
  publicationStatus: MarketplaceConnectorStatus;
  connectionStatus?: string;
}) {
  if (connectionStatus === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
        <CheckCircle2 className="h-3.5 w-3.5" /> Active
      </span>
    );
  }

  if (connectionStatus) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <CircleDashed className="h-3.5 w-3.5" /> Pending
      </span>
    );
  }

  if (publicationStatus === "available") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
        <ShieldCheck className="h-3.5 w-3.5" /> Available
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <Code2 className="h-3.5 w-3.5" /> Preview
    </span>
  );
}
