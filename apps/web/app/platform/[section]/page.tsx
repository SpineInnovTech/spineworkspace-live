"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import {
  Plug,
  Store,
  Rocket,
  Boxes,
  Cable,
  Sparkles,
  Database,
  Brain,
  Zap,
  GitBranch,
  Landmark,
  Eye,
  RefreshCw,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  usePlatformConnectors,
  usePlatformHealth,
  usePlatformCatalog,
  useTriggerSync,
} from "@/lib/platform/hooks";

/**
 * Platform module registry.
 *
 * Keys MUST match the route segment used by the sidebar hrefs in
 * `components/shell/ia-sidebar.tsx` (e.g. "/platform/connectors" -> "connectors"),
 * not the canonical label. Previously these keys used label-derived ids
 * ("integration-manager", "connector-marketplace", ...) that did not match
 * the real hrefs, so 7 of 12 Platform sections silently fell back to the
 * Integration Manager module. `dataSource` declares what this module is
 * honestly backed by today — there is no fabricated KPI/item data here.
 */
type DataSource = "connectors" | "catalog" | "none";

interface PlatformModuleConfig {
  title: string;
  category: string;
  description: string;
  icon: LucideIcon;
  dataSource: DataSource;
}

interface CatalogEntry {
  id?: string;
  name?: string;
  displayName?: string;
  provider?: string;
  description?: string;
  version?: string;
  tags?: string[];
  category?: string;
}

const PLATFORM_CONFIGS: Record<string, PlatformModuleConfig> = {
  connectors: {
    title: "Integration Manager",
    category: "Integration Engine",
    description:
      "Centrally manage connected enterprise SaaS, database bindings, and runtime sync health.",
    icon: Plug,
    dataSource: "connectors",
  },
  marketplace: {
    title: "Connector Marketplace",
    category: "Discovery & Connectors",
    description: "Browse certified MCP connectors and capability providers available to this workspace.",
    icon: Store,
    dataSource: "catalog",
  },
  activation: {
    title: "Activation Hub",
    category: "Ingestion & Pipelines",
    description: "Monitor data hydration, schema normalization, and live pipeline stage execution.",
    icon: Rocket,
    dataSource: "none",
  },
  capabilities: {
    title: "Capability Manager",
    category: "Governance & Tools",
    description: "Configure tool permissions, action schemas, and autonomous policy gates.",
    icon: Boxes,
    dataSource: "none",
  },
  mcp: {
    title: "MCP Pool",
    category: "Model Context Protocol",
    description: "Manage Model Context Protocol servers, client routing, and session isolation.",
    icon: Cable,
    dataSource: "none",
  },
  models: {
    title: "AI Models",
    category: "Intelligence & Routing",
    description: "Configure foundational models, task routing, and rate quotas.",
    icon: Sparkles,
    dataSource: "none",
  },
  knowledge: {
    title: "Knowledge",
    category: "Digital Memory",
    description: "Explore organizational knowledge schemas, document embeddings, and entity relationships.",
    icon: Database,
    dataSource: "none",
  },
  memory: {
    title: "Memory & Continuity",
    category: "Digital Memory",
    description: "Review business episodes, session continuity traces, and promoted organizational facts.",
    icon: Brain,
    dataSource: "none",
  },
  automation: {
    title: "Automation",
    category: "Execution Runtime",
    description: "Manage autonomous OODA loops, signal triggers, and scheduled execution routines.",
    icon: Zap,
    dataSource: "none",
  },
  pipelines: {
    title: "Pipelines",
    category: "Ingestion & ETL",
    description: "Inspect multi-stage normalization pipelines, dead-letter queues, and schema transforms.",
    icon: GitBranch,
    dataSource: "none",
  },
  governance: {
    title: "Governance",
    category: "Security & Trust",
    description: "Enforce authority rules, approval gates, and tenant compliance policies.",
    icon: Landmark,
    dataSource: "none",
  },
  observability: {
    title: "Observability",
    category: "Monitoring & Health",
    description: "Monitor system latency, cache hit ratios, error rates, and signal streams.",
    icon: Eye,
    dataSource: "none",
  },
};

interface PlatformItem {
  id: string;
  title: string;
  description: string;
  status: "connected" | "catalog" | "error";
  meta?: string;
  tags?: string[];
  provider?: string;
}

export default function PlatformDynamicPage() {
  const params = useParams();
  const { toast } = useToast();
  const sectionKey = (params?.section as string) || "connectors";
  const config = PLATFORM_CONFIGS[sectionKey];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Live Gateway Hooks — these already degrade to empty/null honestly when
  // the gateway is unreachable or unauthenticated; no client-side fallback data.
  const {
    connectors,
    isLoading: connectorsLoading,
    error: connectorsError,
    mutate: mutateConnectors,
  } = usePlatformConnectors();
  const { isOnline: isGatewayOnline, isLoading: healthLoading } = usePlatformHealth();
  const { catalog, isLoading: catalogLoading, error: catalogError } = usePlatformCatalog();
  const { triggerSync, syncing } = useTriggerSync();

  if (!config) {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">
          Unknown Platform section &quot;{sectionKey}&quot;.
        </p>
      </div>
    );
  }

  const IconComponent = config.icon;

  const catalogEntries: CatalogEntry[] = Array.isArray(catalog)
    ? catalog
    : Array.isArray(catalog?.items)
      ? catalog.items
      : Array.isArray(catalog?.connectors)
        ? catalog.connectors
        : [];

  const items: PlatformItem[] =
    config.dataSource === "connectors"
      ? connectors.map((c) => ({
          id: c.id,
          title: c.displayName || c.provider,
          description: `Auth: ${c.authType} · Records: ${c.recordCount ?? 0}${
            c.errorMessage ? ` · ${c.errorMessage}` : ""
          }`,
          status: (c.status === "healthy" || c.status === "connected" ? "connected" : "error") as PlatformItem["status"],
          meta: c.lastSyncAt ? `Last synced ${new Date(c.lastSyncAt).toLocaleString()}` : "Not yet synced",
          tags: [c.authType.toUpperCase(), c.provider],
          provider: c.provider,
        }))
      : config.dataSource === "catalog"
        ? catalogEntries.map((entry, idx) => ({
            id: entry?.id ?? entry?.provider ?? `catalog-${idx}`,
            title: entry?.name ?? entry?.displayName ?? entry?.provider ?? "Unnamed connector",
            description: entry?.description ?? "No description provided by the catalog.",
            status: "catalog" as const,
            meta: entry?.version ? `v${entry.version}` : undefined,
            tags: entry?.tags ?? (entry?.category ? [entry.category] : undefined),
            provider: entry?.provider,
          }))
        : [];

  const filteredItems = items.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedItem = filteredItems.find((item) => item.id === selectedId) ?? null;

  const isLoading =
    config.dataSource === "connectors" ? connectorsLoading : config.dataSource === "catalog" ? catalogLoading : false;
  const dataError = config.dataSource === "connectors" ? connectorsError : config.dataSource === "catalog" ? catalogError : null;

  const handleSync = async (item: PlatformItem) => {
    if (!item.provider) return;
    try {
      await triggerSync(item.provider, item.id);
      toast({
        title: "Sync requested",
        description: `Requested a sync for ${item.title}. This list will update once the Gateway confirms completion.`,
      });
    } catch {
      toast({
        title: "Sync request failed",
        description: `Could not reach the Gateway to sync ${item.title}.`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary/80">
              SpineWorkspace Platform
            </span>
            <span className="text-[10px] text-muted-foreground">•</span>
            <span className="text-[10px] text-muted-foreground font-mono">{config.category}</span>
            <span className="text-[10px] text-muted-foreground">•</span>
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 ${
                healthLoading
                  ? "text-muted-foreground"
                  : isGatewayOnline
                    ? "text-success dark:text-success border-success/30"
                    : "text-warning dark:text-warning border-warning/30"
              }`}
            >
              {healthLoading ? "Checking Gateway..." : isGatewayOnline ? "● Gateway Live" : "○ Gateway Unavailable"}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <IconComponent className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{config.title}</h1>
          </div>
          <p className="text-xs text-muted-foreground mt-1 max-w-3xl">{config.description}</p>
        </div>

        {config.dataSource === "connectors" && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs gap-1.5"
              onClick={async () => {
                await mutateConnectors();
                toast({ title: "Refreshed", description: "Re-fetched connector state from the Gateway." });
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        )}
      </div>

      {config.dataSource === "none" ? (
        <Card className="p-6">
          <p className="text-sm font-medium text-foreground">Not yet connected to live telemetry</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
            {config.title} does not yet have a wired backend endpoint in this environment. This page
            intentionally shows no activity data, counts, or health figures rather than placeholder or
            fabricated values. Once the corresponding Spine/Gateway endpoint ships, this module will list
            real {config.title.toLowerCase()} records here.
          </p>
        </Card>
      ) : (
        <>
          {/* Status strip — only real, computed values, never fabricated metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="p-4 shadow-xs">
              <p className="text-xs text-muted-foreground">
                {config.dataSource === "connectors" ? "Connected Integrations" : "Catalog Entries"}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {isLoading ? "—" : items.length}
              </p>
            </Card>
            <Card className="p-4 shadow-xs">
              <p className="text-xs text-muted-foreground">Gateway</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {healthLoading ? "—" : isGatewayOnline ? "Live" : "Offline"}
              </p>
            </Card>
          </div>

          {dataError && (
            <Card className="p-4 border-destructive/40">
              <p className="text-xs text-destructive">
                Could not load {config.title.toLowerCase()} data from the Gateway. Showing no records
                rather than stale or fabricated ones.
              </p>
            </Card>
          )}

          {/* Main Items Listing */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-foreground">
                {config.dataSource === "connectors" ? "Connected integrations" : "Catalog"} (
                {filteredItems.length})
              </h2>

              <div className="relative w-72">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={`Search ${config.title}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 w-full rounded-md border bg-background pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>

            {!isLoading && filteredItems.length === 0 ? (
              <Card className="p-6">
                <p className="text-sm text-muted-foreground">
                  {config.dataSource === "connectors"
                    ? "No integrations connected yet."
                    : "No catalog data available from the Gateway."}
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-[2fr_1fr]">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {filteredItems.map((item) => (
                    <Card
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`flex cursor-pointer flex-col justify-between p-4 shadow-xs transition-colors hover:border-primary/40 ${
                        selectedId === item.id ? "border-primary/60" : ""
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-foreground leading-snug">
                            {item.title}
                          </h3>
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 capitalize ${
                              item.status === "connected"
                                ? "text-success dark:text-success border-success/30"
                                : item.status === "error"
                                  ? "text-destructive border-destructive/30"
                                  : "text-muted-foreground border-border"
                            }`}
                          >
                            {item.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-3 mt-3 border-t flex items-center justify-between text-xs">
                        {item.meta && (
                          <span className="text-[11px] text-muted-foreground font-mono">{item.meta}</span>
                        )}
                        {config.dataSource === "connectors" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs text-primary hover:underline px-2"
                            disabled={syncing === item.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSync(item);
                            }}
                          >
                            {syncing === item.id ? "Syncing…" : "Sync"}
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Inspect panel — operates on the selected object */}
                <Card className="p-4 shadow-xs h-fit lg:sticky lg:top-6">
                  <p className="text-xs font-semibold text-foreground mb-2">Inspect</p>
                  {selectedItem ? (
                    <div className="space-y-2 text-xs">
                      <p className="font-semibold text-foreground">{selectedItem.title}</p>
                      <p className="text-muted-foreground">{selectedItem.description}</p>
                      {selectedItem.meta && (
                        <p className="font-mono text-[11px] text-muted-foreground">{selectedItem.meta}</p>
                      )}
                      {selectedItem.tags && selectedItem.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {selectedItem.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Select an item from the list to inspect its details.
                    </p>
                  )}
                </Card>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
