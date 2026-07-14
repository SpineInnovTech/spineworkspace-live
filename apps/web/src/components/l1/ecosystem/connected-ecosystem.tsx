/**
 * Connected Ecosystem
 *
 * A product evidence surface for connected work. This is deliberately not an
 * Integration Manager: it displays only routes which have already passed the
 * Configuration -> Wiring -> Activation boundary. It never offers connection
 * setup, route selection, or provider-native administration.
 */
"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  CircleAlert,
  Database,
  GitBranch,
  Globe2,
  Layers3,
  Link2,
  RefreshCw,
  Route,
  ShieldCheck,
  Sparkles,
  Unplug,
  Workflow,
} from "lucide-react";
import {
  type ConnectedEcosystemEvidence,
  type ConnectedEcosystemIntegration,
  type ConnectedEcosystemRoute,
} from "@/lib/connected-ecosystem-client";
import { cn } from "@/lib/utils";

type EcosystemTab = "ecosystem" | "tools" | "flows" | "spine";

type ProviderTone = {
  soft: string;
  border: string;
};

const TABS: Array<{ id: EcosystemTab; label: string; icon: typeof Globe2 }> = [
  { id: "ecosystem", label: "Ecosystem", icon: Globe2 },
  { id: "tools", label: "Tools", icon: Layers3 },
  { id: "flows", label: "Flows", icon: Workflow },
  { id: "spine", label: "Spine", icon: Database },
];

const PROVIDER_TONES: ProviderTone[] = [
  {
    soft: "bg-sky-500/10 text-sky-800 dark:text-sky-200",
    border: "border-sky-500/25",
  },
  {
    soft: "bg-violet-500/10 text-violet-800 dark:text-violet-200",
    border: "border-violet-500/25",
  },
  {
    soft: "bg-amber-500/10 text-amber-800 dark:text-amber-200",
    border: "border-amber-500/25",
  },
  {
    soft: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
    border: "border-emerald-500/25",
  },
  {
    soft: "bg-rose-500/10 text-rose-800 dark:text-rose-200",
    border: "border-rose-500/25",
  },
];

function label(value: string): string {
  return value.replace(/[._-]+/g, " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function capabilityLabel(capabilityId: string): string {
  const [, ...operation] = capabilityId.split(".");
  return label(operation.join(" ") || capabilityId);
}

function getTone(provider: string): ProviderTone {
  let hash = 0;
  for (const character of provider) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return PROVIDER_TONES[Math.abs(hash) % PROVIDER_TONES.length];
}

function safeTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "just now";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  }).format(date);
}

function userSafeError(error: string): string {
  if (!error.trim()) return "The activated work network could not be read right now.";
  return error.length > 180 ? "The activated work network could not be read right now." : error;
}

function HealthBadge({ health }: { health: "active" | "connected" }) {
  const active = health === "active";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        active
          ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
          : "bg-amber-500/10 text-amber-800 dark:text-amber-200"
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", active ? "bg-emerald-500" : "bg-amber-500")}
      />
      {active ? "Active" : "Connected"}
    </span>
  );
}

function MiniMetric({
  label: metricLabel,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-white/55 bg-white/65 px-3 py-2.5 shadow-xs backdrop-blur dark:border-white/10 dark:bg-black/10">
      <div className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
        {metricLabel}
      </div>
      <div className="mt-1 text-lg font-semibold tracking-tight text-foreground">{value}</div>
      <div className="truncate text-[11px] text-muted-foreground" title={detail}>
        {detail}
      </div>
    </div>
  );
}

function ConnectionLine({ count }: { count: number }) {
  return (
    <div className="hidden min-w-20 items-center justify-center gap-1.5 xl:flex" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-border via-primary/60 to-border" />
      <span className="grid h-7 w-7 place-items-center rounded-full border border-primary/20 bg-primary/10 text-[11px] font-bold text-primary">
        {count}
      </span>
      <ArrowRight className="h-4 w-4 text-primary/70" />
    </div>
  );
}

/** Keeps the product sequence legible once the three nodes stack below xl. */
function CompactConnectionHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 px-1 text-[11px] font-medium text-muted-foreground xl:hidden">
      <span className="h-px w-5 bg-border" />
      <ArrowDown className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

function ProviderMark({ provider, className }: { provider: string; className?: string }) {
  const tone = getTone(provider);
  const initials = provider
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[11px] font-bold shadow-xs",
        tone.soft,
        className
      )}
      aria-hidden="true"
    >
      {initials || "IW"}
    </span>
  );
}

function EvidenceSkeleton() {
  return (
    <div
      className="space-y-4"
      role="status"
      aria-live="polite"
      aria-label="Loading connected ecosystem evidence"
    >
      <div className="grid gap-4 xl:grid-cols-[1fr_auto_1.08fr_auto_0.8fr]">
        {["h-44", "h-44", "h-44"].map((height, index) => (
          <div
            key={index}
            className={cn(
              "animate-pulse rounded-2xl border border-border bg-muted/45",
              height,
              index === 1 ? "xl:col-start-3" : index === 2 ? "xl:col-start-5" : ""
            )}
          />
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-border bg-muted/45"
          />
        ))}
      </div>
    </div>
  );
}

function NoEvidenceState({
  configured,
  error,
  onRefresh,
}: {
  configured: boolean;
  error?: string | null;
  onRefresh?: () => void;
}) {
  const hasError = Boolean(error);
  return (
    <div
      className="rounded-2xl border border-dashed border-border bg-card/70 p-7 sm:p-10"
      role={hasError ? "alert" : "status"}
      aria-live={hasError ? "assertive" : "polite"}
    >
      <div className="mx-auto max-w-xl text-center">
        <div
          className={cn(
            "mx-auto grid h-12 w-12 place-items-center rounded-2xl",
            hasError
              ? "bg-amber-500/10 text-amber-700 dark:text-amber-200"
              : "bg-primary/10 text-primary"
          )}
        >
          {hasError ? <CircleAlert className="h-6 w-6" /> : <Unplug className="h-6 w-6" />}
        </div>
        <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
          {hasError ? "Connected work is temporarily unavailable" : "No activated work routes yet"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {hasError
            ? userSafeError(error || "")
            : configured
              ? "This view stays empty until a configured tool passes activation and becomes eligible for governed work. Nothing is being simulated here."
              : "This workspace is not connected to the Gateway evidence service yet. Once it is, this page will show only activated routes—not a catalog of possible tools."}
        </p>
        {onRefresh && configured && (
          <button
            type="button"
            onClick={onRefresh}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

function ProviderStack({
  integrations,
  selectedProvider,
  onSelect,
}: {
  integrations: ConnectedEcosystemIntegration[];
  selectedProvider: string | null;
  onSelect: (provider: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Your tools
          </div>
          <h2 className="mt-1 text-base font-semibold text-foreground">Activated sources</h2>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
          {integrations.length} {integrations.length === 1 ? "tool" : "tools"}
        </span>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
        {integrations.map((integration) => {
          const selected = integration.provider === selectedProvider;
          const tone = getTone(integration.provider);
          return (
            <button
              type="button"
              key={integration.provider}
              onClick={() => onSelect(integration.provider)}
              className={cn(
                "group flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-all",
                selected
                  ? cn("bg-muted/65 shadow-xs", tone.border)
                  : "border-transparent bg-muted/35 hover:border-border hover:bg-muted/60"
              )}
              aria-pressed={selected}
            >
              <ProviderMark provider={integration.provider} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {label(integration.provider)}
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {integration.activatedCapabilityIds.length} governed{" "}
                  {integration.activatedCapabilityIds.length === 1 ? "route" : "routes"}
                </span>
              </span>
              <HealthBadge health={integration.health} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

function WorkbenchNode({ routeCount }: { routeCount: number }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/12 via-card to-card p-5 shadow-sm">
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Product workbench
          </div>
          <h2 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
            One place to work
          </h2>
          <p className="mt-1.5 text-sm leading-5 text-muted-foreground">
            Tools become composable capabilities only after their routes are activated.
          </p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Workflow className="h-5 w-5" />
        </span>
      </div>
      <div className="relative mt-4 flex items-center gap-2 text-xs font-semibold text-primary">
        <span className="h-2 w-2 rounded-full bg-primary" />
        {routeCount} governed {routeCount === 1 ? "route" : "routes"} available here
      </div>
    </section>
  );
}

function SpineNode({ evidence }: { evidence: ConnectedEcosystemEvidence }) {
  const relationCount = evidence.verifiedRelationshipSummary?.relationshipCount || 0;
  const focusedEntity = evidence.verifiedRelationshipSummary?.entity;
  return (
    <section className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-card to-card p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-800 dark:text-emerald-200">
            <Database className="h-3.5 w-3.5" />
            Canonical Spine
          </div>
          <h2 className="mt-3 text-lg font-semibold tracking-tight text-foreground">
            Continuity that stays
          </h2>
          <p className="mt-1.5 text-sm leading-5 text-muted-foreground">
            {focusedEntity
              ? `${label(focusedEntity.type)} relationships are verified for the focused work.`
              : "Verified relationships appear when the focused work is known to the Spine."}
          </p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white shadow-sm">
          <Database className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        {relationCount > 0
          ? `${relationCount} verified relationships`
          : "No verified relationships for this focus"}
      </div>
    </section>
  );
}

function EcosystemOverview({
  evidence,
  selectedProvider,
  onSelectProvider,
}: {
  evidence: ConnectedEcosystemEvidence;
  selectedProvider: string | null;
  onSelectProvider: (provider: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_5.5rem_minmax(0,1.1fr)_5.5rem_minmax(0,0.82fr)]">
        <ProviderStack
          integrations={evidence.integrations}
          selectedProvider={selectedProvider}
          onSelect={onSelectProvider}
        />
        <ConnectionLine count={evidence.activation.routeCount} />
        <CompactConnectionHint>
          {evidence.activation.routeCount} activated{" "}
          {evidence.activation.routeCount === 1 ? "route enters" : "routes enter"} the Workbench
        </CompactConnectionHint>
        <WorkbenchNode routeCount={evidence.activation.routeCount} />
        <ConnectionLine count={evidence.verifiedRelationshipSummary?.relationshipCount || 0} />
        <CompactConnectionHint>Verified outcomes carry forward to the Spine</CompactConnectionHint>
        <SpineNode evidence={evidence} />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card px-4 py-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Configuration is authority
          </div>
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
            A tool becomes visible here only after its configured route is activated.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Route className="h-4 w-4 text-primary" />
            Work stays in context
          </div>
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
            The Workbench composes eligible capabilities beside the work—not in a tool switcher.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <GitBranch className="h-4 w-4 text-primary" />
            Outcomes remain connected
          </div>
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
            The Spine records verified continuity instead of becoming another connector cache.
          </p>
        </div>
      </div>
    </div>
  );
}

function ToolDetail({
  integration,
  routes,
}: {
  integration: ConnectedEcosystemIntegration | null;
  routes: ConnectedEcosystemRoute[];
}) {
  if (!integration) return null;
  const tone = getTone(integration.provider);
  return (
    <aside className={cn("rounded-2xl border bg-card p-5 shadow-xs", tone.border)}>
      <div className="flex items-start gap-3">
        <ProviderMark provider={integration.provider} className="h-11 w-11 rounded-2xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {label(integration.provider)}
            </h2>
            <HealthBadge health={integration.health} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Activated for governed work in this workspace.
          </p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {routes.length > 0 ? (
          routes.map((route) => (
            <div key={route.capabilityId} className="rounded-xl bg-muted/50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {capabilityLabel(route.capabilityId)}
                </span>
                <span className="rounded-full bg-background px-2 py-1 text-[10px] font-semibold text-muted-foreground">
                  {route.capabilities.length} capability{" "}
                  {route.capabilities.length === 1 ? "contract" : "contracts"}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{route.contribution}</p>
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-muted/25 p-4 text-sm leading-6 text-muted-foreground">
            This source is connected, but it has no activated work routes yet. It cannot be selected
            for governed work until activation completes.
          </div>
        )}
      </div>
    </aside>
  );
}

function ToolsTab({
  evidence,
  selectedProvider,
  onSelectProvider,
}: {
  evidence: ConnectedEcosystemEvidence;
  selectedProvider: string | null;
  onSelectProvider: (provider: string) => void;
}) {
  const selected =
    evidence.integrations.find((integration) => integration.provider === selectedProvider) ||
    evidence.integrations[0] ||
    null;
  const selectedRoutes = evidence.routes.filter((route) => route.provider === selected?.provider);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(22rem,0.82fr)]">
      <section className="rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="flex items-start justify-between gap-4 px-1 pb-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Activated tools
            </div>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
              Tools that can actually participate
            </h2>
          </div>
          <Link2 className="mt-1 h-5 w-5 text-primary" />
        </div>
        <div className="divide-y divide-border">
          {evidence.integrations.map((integration) => {
            const selectedItem = integration.provider === selected?.provider;
            const toolRoutes = evidence.routes.filter(
              (route) => route.provider === integration.provider
            );
            return (
              <button
                type="button"
                key={integration.provider}
                onClick={() => onSelectProvider(integration.provider)}
                className={cn(
                  "flex w-full items-center gap-3 px-2 py-4 text-left transition-colors",
                  selectedItem ? "bg-muted/45" : "hover:bg-muted/35"
                )}
                aria-pressed={selectedItem}
              >
                <ProviderMark provider={integration.provider} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {label(integration.provider)}
                    </span>
                    <HealthBadge health={integration.health} />
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {toolRoutes.map((route) => capabilityLabel(route.capabilityId)).join(" · ")}
                  </span>
                </span>
                <ArrowRight
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform",
                    selectedItem ? "translate-x-0.5 text-primary" : "text-muted-foreground"
                  )}
                />
              </button>
            );
          })}
        </div>
      </section>
      <ToolDetail integration={selected} routes={selectedRoutes} />
    </div>
  );
}

function FlowRoute({ route }: { route: ConnectedEcosystemRoute }) {
  const tone = getTone(route.provider);
  return (
    <article className={cn("rounded-2xl border bg-card p-5 shadow-xs", tone.border)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ProviderMark provider={route.provider} />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
              {label(route.provider)} route
            </div>
            <h2
              className="truncate text-base font-semibold text-foreground"
              title={capabilityLabel(route.capabilityId)}
            >
              {capabilityLabel(route.capabilityId)}
            </h2>
          </div>
        </div>
        <HealthBadge health={route.health.state} />
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{route.contribution}</p>
      <div className="mt-5 overflow-x-auto pb-1">
        <div className="flex min-w-max items-center gap-1.5">
          {route.path.map((step, index) => (
            <div className="flex items-center gap-1.5" key={`${step}-${index}`}>
              <span
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold",
                  index === route.path.length - 1
                    ? cn(tone.soft, tone.border)
                    : "border-border bg-muted/55 text-muted-foreground"
                )}
              >
                {step}
              </span>
              {index < route.path.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/70" />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {route.capabilities.map((capability) => (
          <span
            key={capability}
            className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
          >
            {capability}
          </span>
        ))}
      </div>
    </article>
  );
}

function FlowsTab({ evidence }: { evidence: ConnectedEcosystemEvidence }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Governed paths
          </div>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
            How work moves without tool juggling
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Every path starts from an activated route
        </div>
      </div>
      {evidence.routes.length > 0 ? (
        <div className="grid gap-4 2xl:grid-cols-2">
          {evidence.routes.map((route) => (
            <FlowRoute key={route.capabilityId} route={route} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/70 p-6 text-sm leading-6 text-muted-foreground">
          Connected sources are visible above, but no source has completed activation for governed
          work yet. This Workbench will not invent a route.
        </div>
      )}
    </div>
  );
}

function SpineTab({ evidence }: { evidence: ConnectedEcosystemEvidence }) {
  const context = evidence.activeWorkContext;
  const relationshipSummary = evidence.verifiedRelationshipSummary;
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Current continuity
            </div>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
              Active work context
            </h2>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Activity className="h-5 w-5" />
          </span>
        </div>
        {context.state === "active" ? (
          <div className="mt-5 space-y-3">
            <div className="rounded-xl bg-muted/55 p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Where you are working
              </div>
              <div className="mt-1 break-all text-sm font-semibold text-foreground">
                {context.route}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{label(context.viewId)}</div>
            </div>
            {context.entity ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5">
                <Database className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-200" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-foreground">
                    Focused {label(context.entity.type)}
                  </div>
                  <div
                    className="truncate text-[11px] text-muted-foreground"
                    title={context.entity.id}
                  >
                    {context.entity.id}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                This focus has no entity binding yet, so no relationship is inferred.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/25 p-4 text-sm leading-6 text-muted-foreground">
            {context.state === "unavailable"
              ? "The active-context projection is unavailable. Connected tool evidence remains accurate, but no focus is shown."
              : "Open a piece of work to establish a bounded context. The Spine will never guess one."}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-card to-card p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-800 dark:text-emerald-200">
              Verified relationship evidence
            </div>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
              The work that carries forward
            </h2>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white">
            <GitBranch className="h-5 w-5" />
          </span>
        </div>
        {relationshipSummary ? (
          <div className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-3xl font-semibold tracking-tight text-foreground">
                  {relationshipSummary.relationshipCount}
                </div>
                <div className="text-xs text-muted-foreground">
                  verified relationships around this {label(relationshipSummary.entity.type)}
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
                Verified
              </span>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {relationshipSummary.byType.map((relationship) => (
                <div
                  key={relationship.type}
                  className="rounded-xl border border-emerald-500/15 bg-background/65 px-3 py-2.5"
                >
                  <div className="text-sm font-semibold text-foreground">{relationship.count}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {label(relationship.type)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-emerald-500/25 bg-background/45 p-4 text-sm leading-6 text-muted-foreground">
            No verified relationship summary is available for the current focus. The Spine shows
            evidence when it is verified; it does not manufacture a relationship graph from
            connector records.
          </div>
        )}
      </section>
    </div>
  );
}

export interface ConnectedEcosystemProps {
  /** Gateway-derived evidence from the already-activated runtime only. */
  evidence: ConnectedEcosystemEvidence | null;
  loading?: boolean;
  error?: string | null;
  configured?: boolean;
  onRefresh?: () => void;
  className?: string;
}

/**
 * The visual "showdown" surface: sources, activated work routes, and verified
 * continuity in one place. There is intentionally no default sample data.
 */
export function ConnectedEcosystem({
  evidence,
  loading = false,
  error = null,
  configured = true,
  onRefresh,
  className,
}: ConnectedEcosystemProps) {
  const [activeTab, setActiveTab] = useState<EcosystemTab>("ecosystem");
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  const routeCount = evidence?.activation.routeCount || 0;
  const relationshipCount = evidence?.verifiedRelationshipSummary?.relationshipCount || 0;
  const selectedProviderRoutes = useMemo(
    () => evidence?.routes.filter((route) => route.provider === selectedProvider) || [],
    [evidence?.routes, selectedProvider]
  );

  useEffect(() => {
    if (!evidence?.integrations.length) {
      setSelectedProvider(null);
      return;
    }
    if (
      !selectedProvider ||
      !evidence.integrations.some((tool) => tool.provider === selectedProvider)
    ) {
      setSelectedProvider(evidence.integrations[0].provider);
    }
  }, [evidence?.integrations, selectedProvider]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % TABS.length;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = TABS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = TABS[nextIndex];
    setActiveTab(nextTab.id);
    window.setTimeout(
      () => document.getElementById(`connected-ecosystem-tab-${nextTab.id}`)?.focus(),
      0
    );
  };

  const tabContent = () => {
    if (!evidence || evidence.integrations.length === 0) {
      return <NoEvidenceState configured={configured} error={error} onRefresh={onRefresh} />;
    }
    switch (activeTab) {
      case "tools":
        return (
          <ToolsTab
            evidence={evidence}
            selectedProvider={selectedProvider}
            onSelectProvider={setSelectedProvider}
          />
        );
      case "flows":
        return <FlowsTab evidence={evidence} />;
      case "spine":
        return <SpineTab evidence={evidence} />;
      case "ecosystem":
      default:
        return (
          <EcosystemOverview
            evidence={evidence}
            selectedProvider={selectedProvider}
            onSelectProvider={setSelectedProvider}
          />
        );
    }
  };

  return (
    <main className={cn("mx-auto w-full max-w-[1480px] space-y-5 p-4 sm:p-6 lg:p-8", className)}>
      <section className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/12 via-card to-card p-5 shadow-xs sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-emerald-500/8 blur-3xl" />
        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
              <Globe2 className="h-3.5 w-3.5" />
              Your connected work network
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Keep your tools. Connect the work.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
              See what is actually connected, what each tool contributes, and how verified work
              carries forward—without leaving the Workbench.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {evidence && (
              <span className="rounded-full border border-border bg-background/70 px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
                Snapshot {safeTimestamp(evidence.generatedAt)}
              </span>
            )}
            {onRefresh && configured && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/80 px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                Refresh evidence
              </button>
            )}
          </div>
        </div>
        <div className="relative mt-5 grid gap-2 sm:grid-cols-3">
          <MiniMetric
            label="Activated tools"
            value={String(evidence?.integrations.length || 0)}
            detail="not a connector catalog"
          />
          <MiniMetric
            label="Governed routes"
            value={String(routeCount)}
            detail="available in context"
          />
          <MiniMetric
            label="Spine links"
            value={String(relationshipCount)}
            detail={relationshipCount ? "verified continuity" : "only shown when verified"}
          />
        </div>
      </section>

      <nav
        className="flex w-full gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1.5 shadow-xs"
        aria-label="Connected ecosystem views"
        role="tablist"
      >
        {TABS.map((tab, index) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`connected-ecosystem-tab-${tab.id}`}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              role="tab"
              className={cn(
                "inline-flex min-w-max flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              aria-selected={active}
              aria-controls={`connected-ecosystem-panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div
        id={`connected-ecosystem-panel-${activeTab}`}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`connected-ecosystem-tab-${activeTab}`}
      >
        {loading && !evidence ? <EvidenceSkeleton /> : tabContent()}
      </div>

      {evidence &&
        routeCount > 0 &&
        selectedProviderRoutes.length > 0 &&
        activeTab === "ecosystem" && (
          <p className="px-1 text-xs leading-5 text-muted-foreground">
            Selected {label(selectedProvider || "tool")} contributes {selectedProviderRoutes.length}{" "}
            activated {selectedProviderRoutes.length === 1 ? "route" : "routes"}. Select it in the
            network to inspect its capabilities under Tools.
          </p>
        )}
    </main>
  );
}

export default ConnectedEcosystem;
