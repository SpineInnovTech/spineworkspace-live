"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { mapContinuityRuns, type ContinuityRunView } from "@/lib/continuity-runs";

type PlatformSectionCopy = { title: string; description: string };

const PLATFORM_COPY: Record<string, PlatformSectionCopy> = {
  "integration-manager": {
    title: "Integration Manager",
    description:
      "Host Connections, Direct Connections, ConnectionBindings, and Workspace Connections. Provider auth stays in Connection Fabric.",
  },
  "connector-marketplace": {
    title: "Connector Marketplace",
    description:
      "Find your apps, authorize your own accounts, and manage your connections.",
  },
  "activation-hub": {
    title: "Activation Hub",
    description: "Workspace activation stages from persisted Gateway evidence (/api/activation/readiness).",
  },
  "capability-manager": {
    title: "Capability Manager",
    description: "Authorized semantic capability routes from connected-ecosystem evidence; plans use Govern.",
  },
  "mcp-pool": {
    title: "MCP Registry",
    description:
      "Canonical MCP registry entries, servers, tools, capability mappings, runtime health, and binding eligibility. This page does not connect providers.",
  },
  "ai-models": {
    title: "AI Models",
    description:
      "Models and agents recorded for this tenant. Agents are the runtime actors on this page — not a separate catalog.",
  },
  "memory-continuity": {
    title: "Memory & Continuity",
    description: "Continuity runs written after a reconciled execution. Other tenants' runs are not listed.",
  },
  knowledge: {
    title: "Knowledge",
    description: "Knowledge records stored for this tenant. This page does not invent documents.",
  },
  automation: {
    title: "Automation",
    description: "Automation definitions recorded for this tenant.",
  },
  pipelines: {
    title: "Pipelines",
    description: "Pipeline definitions recorded for this tenant.",
  },
  governance: {
    title: "Governance",
    description: "Governance decisions recorded for this tenant.",
  },
  runtime: {
    title: "Runtime",
    description:
      "Runtime bindings recorded for this tenant. Automation, Pipelines, Governance, and Observability are the surfaces that use them.",
  },
  observability: {
    title: "Observability",
    description:
      "Context assembly traces for this tenant — latency, exclusions, config version, misses, and auth failures. Other tenants are not listed.",
  },
};

import {
  usePlatformConnectors,
  usePlatformHealth,
  useTriggerSync,
} from "@/lib/platform/hooks";
import { ConnectorLookupState } from "@/components/platform/connector-lookup-state";
import { resolvePlatformSection } from "@/lib/platform/section-routes";
import { SectionLedger } from "@/components/shell/section-ledger";
import { PLATFORM_SURFACE_BY_ID } from "@spineworkspace/workbench-config";
import { getControlPlaneUrl } from "@/lib/platform/control-plane-origin";
import { resolveSharedConnectionsHref } from "@/lib/platform/shared-connections-surface";
import { ConnectedEcosystemView } from "@/components/iw/views/connected-ecosystem-view";
import { ActivationHubSurface } from "@/components/platform/activation-hub-surface";
import { ProviderAuthorizationPanel } from "@/components/connections/provider-authorization-panel";
import { CapabilityManagerPanel } from "@/components/platform/capability-manager-panel";
import { ContextAssemblyDashboard } from "@/components/platform/context-assembly-dashboard";
import { McpPoolPanel } from "@/components/platform/mcp-pool-panel";
import { PlatformSurfacePanel } from "@/components/platform/platform-surface-panel";
import { Button } from "@/components/ui/button";
import { ExternalLink, Plug, ShieldCheck } from "lucide-react";

function PlatformSectionHeader({ title, description }: PlatformSectionCopy) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground">Platform</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">{title}</h1>
        <p className="max-w-[66ch] text-sm leading-6 text-muted-foreground text-pretty">{description}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
        Same scoped context
      </span>
    </header>
  );
}

function ConnectAppsCallout() {
  const consoleUrl = getControlPlaneUrl("/integrate");
  /** Shared My Connections surface: Platform Integration Manager, not marketplace?view=mine. */
  const myConnections = resolveSharedConnectionsHref();
  return (
    <div className="mx-auto w-full max-w-6xl px-6 pt-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Plug className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">Bring your apps into view</h2>
            <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
              Browse the catalog or manage your personal provider authorizations.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:shrink-0">
          <Button asChild><Link href="/platform/connector-marketplace">Connect apps</Link></Button>
          <Button asChild variant="outline">
            {myConnections.external ? (
              <a href={myConnections.href}>My connections</a>
            ) : (
              <Link href={myConnections.href}>My connections</Link>
            )}
          </Button>
          {consoleUrl ? <Button asChild variant="outline"><a href={consoleUrl}>Open Platform console</a></Button> : null}
        </div>
      </div>
      <nav aria-label="Connection Fabric" className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          ["Host Connections", "Discover a connection the host already has, then consent it."],
          ["Direct Connections", "SpineWorkspace OAuth only when no host connection exists."],
          ["ConnectionBindings", "Provider identity, consent, scopes, health, and revocation."],
          ["Workspace Connections", "The workspace grant that references one ConnectionBinding."],
        ].map(([title, detail]) => (
          <div key={title} className="rounded-lg border border-border bg-card px-4 py-3">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
          </div>
        ))}
      </nav>
    </div>
  );
}

export default function PlatformDynamicPage() {
  const params = useParams();
  const { toast } = useToast();
  const sectionKey = resolvePlatformSection(params?.section as string | undefined);
  const config = PLATFORM_COPY[sectionKey] ?? {
    title: sectionKey,
    description: "No live source is bound for this section.",
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [continuityRuns, setContinuityRuns] = useState<ContinuityRunView[]>([]);
  const [continuityState, setContinuityState] = useState<
    "idle" | "loading" | "ready" | "unavailable" | "denied"
  >("idle");
  const [continuityRefresh, setContinuityRefresh] = useState(0);

  useEffect(() => {
    if (sectionKey !== "memory-continuity") return;
    let cancelled = false;
    setContinuityState("loading");
    fetch("/api/platform/api/v1/spine/continuity-runs", { credentials: "include" })
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 401) {
          setContinuityRuns([]);
          setContinuityState("denied");
          return;
        }
        if (!response.ok) {
          setContinuityRuns([]);
          setContinuityState("unavailable");
          return;
        }
        const mapped = mapContinuityRuns(await response.json());
        if (mapped.length > 0) {
          setContinuityRuns(mapped);
          setContinuityState("ready");
          return;
        }
        const spine = await fetch(
          "/_workbench/assembled-route?route=platform&section=memory-continuity&hydration=operational",
          { credentials: "include" }
        );
        if (cancelled) return;
        if (!spine.ok) {
          setContinuityRuns([]);
          setContinuityState("ready");
          return;
        }
        const body = (await spine.json()) as {
          fabric?: {
            data?: Array<{ id?: string; title?: string; description?: string; status?: string }>;
          };
        };
        setContinuityRuns(
          (body.fabric?.data ?? []).flatMap((row) =>
            typeof row.id === "string" && typeof row.title === "string"
              ? [
                  {
                    id: row.id,
                    title: row.title,
                    description: row.description || "Recorded in Spine Fabric for this tenant.",
                    meta: row.status || "recorded",
                  },
                ]
              : []
          )
        );
        setContinuityState("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setContinuityRuns([]);
        setContinuityState("unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, [sectionKey, continuityRefresh]);

  const {
    connectors,
    error: connectorsError,
    isLoading: connectorsLoading,
    mutate: mutateConnectors,
  } = usePlatformConnectors();
  const { isOnline: isGatewayOnline, isLoading: healthLoading } = usePlatformHealth();
  const { triggerSync } = useTriggerSync();

  const handleAction = async (item: { id: string; title: string; provider?: string }) => {
    if (sectionKey === "integration-manager" || sectionKey === "connector-marketplace") {
      const provider = item.provider || item.title.toLowerCase().split(" ")[0];
      try {
        await triggerSync(provider, item.id);
        toast({
          title: "Live Sync Triggered",
          description: `Dispatched background synchronization for ${item.title} to Gateway.`,
        });
      } catch {
        toast({
          title: "Sync was not confirmed",
          description: `${item.title} was not marked synced. The gateway did not confirm the command.`,
        });
      }
    } else {
      toast({
        title: "Not wired",
        description: `${item.title} has no governed platform command on this page.`,
      });
    }
  };

  // Compute live items combining static catalogue + live connector state
  const liveItems =
    sectionKey === "integration-manager"
      ? connectors.map((c) => ({
          id: c.id,
          title: c.displayName || c.provider,
          description:
            c.summary ||
            `Status: ${c.status}${c.recordCount ? ` · Records: ${c.recordCount}` : ""}`,
          status: (c.status === "healthy" || c.status === "connected" ? "healthy" : "active") as
            | "healthy"
            | "active",
          meta: c.lastSyncAt ? `Synced ${new Date(c.lastSyncAt).toLocaleTimeString()}` : "Active",
          tags: [c.provider],
          provider: c.provider,
        }))
      : sectionKey === "memory-continuity"
        ? continuityRuns.map((run) => ({
            id: run.id,
            title: run.title,
            description: run.description,
            status: "active" as const,
            meta: run.meta,
            tags: [] as string[],
            provider: undefined,
          }))
        : [];

  const filteredItems = liveItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const usingLiveConnectors = sectionKey === "integration-manager" && connectors.length > 0;
  const continuityFreshness =
    continuityState === "loading"
      ? "Loading continuity runs."
      : continuityState === "denied"
        ? "Sign in to read continuity runs."
        : continuityState === "unavailable"
          ? "Continuity runs are unavailable."
          : continuityRuns.length > 0
            ? `${continuityRuns.length} continuity runs for this tenant.`
            : "No continuity runs for this tenant.";
  const freshness =
    sectionKey === "memory-continuity"
      ? continuityFreshness
      : sectionKey === "integration-manager"
        ? connectors.length > 0
          ? `${connectors.length} connections reported by the gateway.`
          : "No connections reported by the gateway."
      : healthLoading
        ? "Checking whether the gateway is reachable."
        : isGatewayOnline
          ? "No live source is bound for this section."
          : "Gateway is not reachable. No catalog was substituted.";

  const surface = PLATFORM_SURFACE_BY_ID[sectionKey];

  if (sectionKey === "integration-manager" && (connectorsError || connectorsLoading)) {
    return (
      <>
        <ConnectAppsCallout />
        <ConnectorLookupState title={config.title} error={connectorsError} onRetry={mutateConnectors} />
      </>
    );
  }

  if (sectionKey === "connector-marketplace") {
    const consoleUrl = getControlPlaneUrl("/integrate/marketplace");
    const connections = resolveSharedConnectionsHref();
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
        <PlatformSectionHeader {...config} />
        {consoleUrl ? (
          <a href={consoleUrl} className="inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline">
            Open the shared Platform marketplace
          </a>
        ) : null}
        <nav
          aria-label="Integration views"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-1 text-sm shadow-sm"
        >
          <span
            aria-current="page"
            className="inline-flex min-h-9 items-center rounded-lg bg-primary/10 px-3 font-medium text-primary"
          >
            Catalog
          </span>
          {connections.external ? (
            <a
              href={connections.href}
              className="inline-flex min-h-9 items-center rounded-lg px-3 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Integration Manager
            </a>
          ) : (
            <Link
              href={connections.href}
              className="inline-flex min-h-9 items-center rounded-lg px-3 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Integration Manager
            </Link>
          )}
        </nav>
        <ProviderAuthorizationPanel browseCatalog />
        <ConnectedEcosystemView />
      </div>
    );
  }

  if (sectionKey === "activation-hub") {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
        <PlatformSectionHeader {...config} />
        <ActivationHubSurface variant="standalone" />
      </div>
    );
  }

  if (sectionKey === "capability-manager") {
    return (
      <div className="p-6">
        <PlatformSectionHeader {...config} />
        <CapabilityManagerPanel />
      </div>
    );
  }

  if (sectionKey === "mcp-pool") {
    return (
      <div className="p-6">
        <PlatformSectionHeader {...config} />
        <McpPoolPanel />
      </div>
    );
  }

  if (sectionKey === "observability") {
    return (
      <div className="p-6 space-y-8">
        <PlatformSectionHeader {...config} />
        <ContextAssemblyDashboard />
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Recorded signals</h2>
          <PlatformSurfacePanel
            section="observability"
            empty="No observability signals are recorded for this tenant."
          />
        </section>
      </div>
    );
  }

  if (
    sectionKey === "ai-models" ||
    sectionKey === "knowledge" ||
    sectionKey === "automation" ||
    sectionKey === "pipelines" ||
    sectionKey === "governance" ||
    sectionKey === "runtime"
  ) {
    return (
      <div className="p-6">
        <PlatformSectionHeader {...config} />
        <PlatformSurfacePanel
          section={sectionKey === "ai-models" ? "ai-models" : sectionKey}
          empty={`No ${config.title.toLowerCase()} records for this tenant.`}
        />
      </div>
    );
  }

  if (surface?.mode === "planned") {
    return (
      <div className="p-6">
        <PlatformSectionHeader {...config} />
        <p className="text-sm text-muted-foreground">
          {surface.reason ?? "This surface is planned and has no Workbench BFF in this release."}
        </p>
      </div>
    );
  }

  if (surface?.mode === "control_plane") {
    const controlUrl = getControlPlaneUrl(surface.controlPlanePath);
    return (
      <div className="p-6">
        <PlatformSectionHeader {...config} />
        {controlUrl ? (
          <Button asChild variant="default">
            <a href={controlUrl} target="_blank" rel="noopener noreferrer">
              Open in control plane
              <ExternalLink className="ml-2 h-4 w-4" aria-hidden />
            </a>
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            Control plane origin is not configured. Set NEXT_PUBLIC_PLATFORM_ORIGIN for this
            environment.
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      {sectionKey === "integration-manager" && <ConnectAppsCallout />}
      <SectionLedger
        title={config.title}
        summary={config.description}
        freshness={freshness}
        query={searchQuery}
        onQuery={setSearchQuery}
        onRefresh={() => {
          if (sectionKey === "memory-continuity") {
            setContinuityRefresh((value) => value + 1);
            return;
          }
          void mutateConnectors();
          toast({
            title: "Refreshed",
            description: "Asked the gateway for the current connection list.",
          });
        }}
        rows={filteredItems.map((item) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          status: usingLiveConnectors || sectionKey === "memory-continuity" ? item.status : "Catalog",
          meta: usingLiveConnectors || sectionKey === "memory-continuity" ? item.meta : undefined,
        }))}
        notice={notice}
        onInspect={(row) => {
          setNotice(`Inspection requested for ${row.title}.`);
          const item = filteredItems.find((candidate) => candidate.id === row.id);
          if (item) void handleAction(item);
        }}
        empty={
          searchQuery
            ? `Nothing in ${config.title} matches that search.`
            : sectionKey === "memory-continuity" && continuityState === "denied"
              ? "Sign in to read continuity runs."
              : sectionKey === "memory-continuity" && continuityState === "unavailable"
                ? "Continuity runs are unavailable."
                : sectionKey === "memory-continuity"
                  ? "No continuity runs for this tenant."
                  : `${config.title} has no rows yet.`
        }
      />
    </>
  );
}
