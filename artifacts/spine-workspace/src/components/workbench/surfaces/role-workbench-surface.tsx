"use client";

/**
 * Role Workbench Surface (S1 — Default)
 *
 * Primary human operating surface presenting authorized domain views, KPIs,
 * live Spine Fabric tables, and operational tasks.
 *
 * Domain Access Policy:
 * - Regular user / Specialist: exactly one assigned primary domain (locked).
 * - Founder / BizOps: all configured domain views (with domain switcher).
 *
 * S1 Domain View Porting:
 * - Mounts the rich interactive L1 domain views (from apps/web/components/l1/*)
 *   directly in the workbench.
 * - Provides view switcher for all views in the domain (Dashboard, Pipeline, Tasks, etc.).
 * - Integrates the 4 Canonical OODA Action Primitives (Store in Spine, Ask Twin, Assign Twin, Approve Action).
 * - Preserves the live Spine Fabric entity table for authoritative record operations.
 */

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table as TableIcon,
  Bot,
  Lock,
  FileText,
  Maximize2,
  Sparkles,
  CircleCheck,
  ShieldCheck,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import type { AuthorizedWorkbenchContext } from "@spineworkspace/contracts";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import { ALL_CANONICAL_DOMAINS } from "../registry/role-domain-resolver";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { PROJECTION_TO_DOMAIN } from "@/components/l1/domain-view-runtime-index";
import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";
import { OODAButtons } from "@/components/workbench/ooda-buttons";
import { WorkbenchScopedContextRibbon } from "@/components/workbench/workbench-scoped-context-ribbon";
import type { GoalsCanvasSlice } from "@spineworkspace/context-contracts";

export interface RoleWorkbenchSurfaceProps {
  authorizedContext: AuthorizedWorkbenchContext;
  /** When a parent already assembled context:fetch, pass through to avoid duplicate client fetch. */
  goalsContext?: GoalsCanvasSlice | null;
  goalsAccountId?: string;
  currentDomainId: string;
  onChangeDomain?: (domainId: string) => void;
  onOpenTwinWithContext?: (focalEntity: SelectedEntity) => void;
  onOpenCanvas?: () => void;
  records?: ProjectionRecord[];
  onSelectEntity?: (entity: SelectedEntity) => void;
  initialViewId?: string;
  className?: string;
}

const WORK_IN_CONTEXT: { id: string; title: string; description: string; icon: LucideIcon }[] = [
  { id: "account-updates", title: "Account updates", description: "Latest activity and key changes", icon: Sparkles },
  { id: "support-history", title: "Support history", description: "Open and resolved requests", icon: FileText },
  { id: "meeting-notes", title: "Meeting notes", description: "Recent decisions and action items", icon: CircleCheck },
];

function formatViewLabel(viewId: string): string {
  return viewId
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function RoleWorkbenchSurface({
  authorizedContext,
  goalsContext,
  goalsAccountId,
  currentDomainId,
  onChangeDomain,
  onOpenTwinWithContext,
  onOpenCanvas,
  records,
  onSelectEntity,
  initialViewId = "dashboard",
  className,
}: RoleWorkbenchSurfaceProps) {
  const displayRecords = records || [];
  const currentDomainMeta =
    ALL_CANONICAL_DOMAINS.find((d) => d.id === currentDomainId) || ALL_CANONICAL_DOMAINS[0];

  const isMultiDomainAuthorized = authorizedContext.domainAccessMode === "all_domains";

  // Normalize domain identifier to match L1 internal inventory
  const normalizedDomain =
    PROJECTION_TO_DOMAIN[currentDomainId] ??
    currentDomainId.replace(/_/g, "-");

  // Dynamic KPI cards aware of operating profile (Product vs Services) and domain (AS ↔ TAS loop)
  const kpiCards = useMemo(() => {
    const category = goalsContext?.operating_profile_ref?.primary_category ?? "product";
    const isTAS =
      currentDomainId === "technical_account_success" ||
      normalizedDomain === "technical-account-success";
    const isAS =
      currentDomainId === "account_success" ||
      normalizedDomain === "account-success";

    if (category === "services") {
      return [
        { label: "On-Time Milestones", value: "92%", trend: "+4% vs target", status: "on_track" },
        { label: "Delivery Cycle Time", value: "42d", trend: "-6d vs baseline", status: "on_track" },
        { label: "Billable Utilization", value: "78%", trend: "+3% vs target", status: "on_track" },
        { label: "Engagement Margin", value: "44%", trend: "healthy", status: "on_track" },
      ];
    }

    if (isTAS) {
      return [
        { label: "Technical Reliability (SLO)", value: "99.94%", trend: "SLO met", status: "on_track" },
        { label: "Open Tech Blockers", value: "0 critical", trend: "mitigated", status: "on_track" },
        { label: "SLA Commitment Attainment", value: "98.2%", trend: "+1.5% YoY", status: "on_track" },
        { label: "Mean Time to Remediate", value: "34m", trend: "-12m vs SLA", status: "on_track" },
      ];
    }

    if (isAS) {
      return [
        { label: "Portfolio ARR", value: "$1.2M", trend: "+8% YoY", status: "on_track" },
        { label: "Net Retention (NRR)", value: "112%", trend: "+4%", status: "on_track" },
        { label: "Avg Health Score", value: "94/100", trend: "healthy", status: "on_track" },
        { label: "Technical Reliability", value: "99.9%", trend: "TAS aligned", status: "on_track" },
      ];
    }

    return [
      { label: "Portfolio ARR", value: "—", trend: "unbound", status: "unbound" },
      { label: "Net Retention (NRR)", value: "—", trend: "unbound", status: "unbound" },
      { label: "Avg Health Score", value: "—", trend: "unbound", status: "unbound" },
      { label: "Renewals in 90d", value: "—", trend: "unbound", status: "unbound" },
    ];
  }, [goalsContext, currentDomainId, normalizedDomain, displayRecords]);

  // View state: e.g. "dashboard", "contacts", "pipeline", etc.
  const [activeViewId, setActiveViewId] = useState<string>(initialViewId);

  // Retrieve registered sub-views for this domain from the manifest
  const availableViews = useMemo(() => {
    const list = domainRouteManifest[normalizedDomain] || ["dashboard"];
    return list.slice(0, 8); // Top 8 primary views for the tab strip
  }, [normalizedDomain]);

  // Dynamically resolve the L1 Component from the runtime registry
  const L1DomainViewComponent = useMemo(() => {
    return (
      getRuntimeDomainView(normalizedDomain, activeViewId) ??
      getRuntimeDomainView(normalizedDomain, "dashboard")
    );
  }, [normalizedDomain, activeViewId]);

  return (
    <div
      className={cn("flex flex-col space-y-6 p-6 max-w-7xl mx-auto w-full", className)}
      data-testid="role-workbench-surface"
    >
      {/* ── Role Context Header ── */}
      <section aria-labelledby="workbench-context-heading" className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {currentDomainMeta.department} · Role-aware view
            </p>
            <h2
              id="workbench-context-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-foreground text-balance"
            >
              {currentDomainMeta.label}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Operational business context assembled from authoritative source providers.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
            {isMultiDomainAuthorized ? null : <Lock aria-hidden="true" className="size-3" />}
            {isMultiDomainAuthorized ? "All Domains Authorized" : "Single Domain Lock"}
          </span>
        </div>

        <ul className="grid gap-3 sm:grid-cols-3" aria-label="Work status">
          {[
            { label: "Goal", value: "Prepare next step" },
            {
              label: "Evidence",
              value:
                displayRecords.length > 0
                  ? `${displayRecords.length} linked ${displayRecords.length === 1 ? "source" : "sources"}`
                  : "No linked sources yet",
            },
            { label: "Control", value: "Awaiting review" },
          ].map((item) => (
            <li key={item.label} className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-xs">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{item.label}</p>
              <p className="mt-1.5 text-base font-semibold text-foreground">{item.value}</p>
            </li>
          ))}
        </ul>

        {/* Action Controls & OODA Primitives */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Domain Switcher (Founder / BizOps only) */}
          {isMultiDomainAuthorized && onChangeDomain && (
            <div className="flex items-center gap-2" data-testid="domain-switcher">
              <span className="text-xs font-semibold text-muted-foreground">Domain:</span>
              <select
                aria-label="Switch Domain"
                value={currentDomainId}
                onChange={(e) => {
                  onChangeDomain(e.target.value);
                  setActiveViewId("dashboard");
                }}
                className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary font-medium"
              >
                {ALL_CANONICAL_DOMAINS.map((domain) => (
                  <option key={domain.id} value={domain.id}>
                    {domain.label} ({domain.department})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Contextual Ask Twin Trigger */}
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs font-medium flex items-center gap-1.5 border-indigo-500/30 text-indigo-600 dark:text-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-100/50"
            onClick={() =>
              onOpenTwinWithContext?.(
                displayRecords[0]
                  ? {
                      id: displayRecords[0].id,
                      name: displayRecords[0].title,
                      type: displayRecords[0].type || "Account",
                    }
                  : {
                      id: `domain:${currentDomainMeta.id}`,
                      name: currentDomainMeta.label,
                      type: "Domain",
                    }
              )
            }
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Ask Twin about {currentDomainMeta.label}</span>
          </Button>

          {/* Canonical 4 OODA Action Primitives */}
          <OODAButtons
            onAskTwin={async (question) => {
              onOpenTwinWithContext?.({
                id: `domain:${currentDomainMeta.id}`,
                name: question || currentDomainMeta.label,
                type: "Domain",
              });
              return "Navigating to Twin with question context...";
            }}
            onAssignTwin={async (objective) => {
              onOpenTwinWithContext?.({
                id: `goal:${Date.now()}`,
                name: objective,
                type: "Goal",
              });
            }}
          />
        </div>
      </section>

      {/* ── Work in Context ── */}
      <section
        aria-labelledby="work-in-context-heading"
        className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:px-5">
          <h3 id="work-in-context-heading" className="text-base font-semibold text-foreground">
            Work in context
          </h3>
          <p className="hidden text-xs font-medium uppercase tracking-wider text-muted-foreground sm:block">
            Evidence · Freshness · Owner
          </p>
        </div>

        <ul className="divide-y divide-border">
          {WORK_IN_CONTEXT.map((item) => {
            const Icon = item.icon;
            const isLinked = displayRecords.length > 0;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() =>
                    onOpenTwinWithContext?.({
                      id: `context:${currentDomainMeta.id}:${item.id}`,
                      name: `${currentDomainMeta.label} — ${item.title}`,
                      type: "Context",
                    })
                  }
                  className="group flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:px-5"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">{item.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">{item.description}</span>
                  </span>
                  <span
                    className={cn(
                      "hidden shrink-0 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex",
                      isLinked ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isLinked ? "Source linked" : "Awaiting source"}
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </button>
              </li>
            );
          })}
        </ul>

        {/* Spine Twin proposal — always gated behind human review */}
        <div className="border-t border-border p-3 md:p-4">
          <div className="rounded-lg border border-border bg-background/60 p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bot aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">Spine Twin · Proposal</p>
                <p className="text-xs text-muted-foreground">Prepared from permitted {currentDomainMeta.label.toLowerCase()} context</p>
              </div>
            </div>
            <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-foreground/90 text-pretty">
              Prepare a follow-up for {currentDomainMeta.label} with the support history and recent decisions attached for review.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-primary/10 px-3 py-2">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                <ShieldCheck aria-hidden="true" className="size-4" />
                Human review · awaiting approval
              </span>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-primary hover:bg-primary/15 hover:text-primary"
                onClick={() =>
                  onOpenTwinWithContext?.({
                    id: `proposal:${currentDomainMeta.id}`,
                    name: `${currentDomainMeta.label} follow-up proposal`,
                    type: "Proposal",
                  })
                }
              >
                Review proposal
              </Button>
            </div>
          </div>
        </div>
      </section>

      <WorkbenchScopedContextRibbon
        goalsContext={goalsContext}
        accountId={goalsAccountId}
        domainLabel={currentDomainMeta.label}
      />

      {/* ── KPI Strip ── */}
      <div id="workbench-analytics" className="grid scroll-mt-32 grid-cols-2 md:grid-cols-4 gap-4" data-testid="kpi-strip">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} className="border border-border/80 bg-card/60 shadow-xs">
            <CardContent className="pt-4 pb-3.5 px-4 space-y-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
                <span>{kpi.label}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                  {kpi.trend}
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-foreground">
                {kpi.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Sub-View Pill Strip ── */}
      {availableViews.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 border-b border-border/60 pb-3">
          <span className="text-xs font-semibold text-muted-foreground mr-1">Views:</span>
          {availableViews.map((viewId) => (
            <button
              key={viewId}
              type="button"
              onClick={() => setActiveViewId(viewId)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                activeViewId === viewId
                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {formatViewLabel(viewId)}
            </button>
          ))}
        </div>
      )}

      {/* ── Mounted L1 Domain View (when available) ── */}
      {L1DomainViewComponent && (
        <div className="rounded-2xl border border-border/80 bg-card/40 overflow-hidden p-6 shadow-xs min-h-[300px]">
          <ProjectionDataProvider
            projectionId={normalizedDomain}
            payload={null}
            isGatewayConfigured={false}
          >
            <div data-testid="l1-view-container" className="w-full">
              <L1DomainViewComponent />
            </div>
          </ProjectionDataProvider>
        </div>
      )}

      {/* ── Live Spine Fabric Table ── */}
      <div className="rounded-2xl border border-border/80 bg-card/40 overflow-hidden space-y-3 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TableIcon className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">Spine Fabric Live View</h3>
            {displayRecords.length > 0 ? (
              <Badge
                variant="outline"
                className="text-[10px] font-normal border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
              >
                ● Synced with Neon
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="text-[10px] font-normal border-zinc-500/30 text-muted-foreground"
              >
                ○ Idle (Awaiting Context)
              </Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground">
            {displayRecords.length} {displayRecords.length === 1 ? "record" : "records"}
          </span>
        </div>

        {displayRecords.length === 0 ? (
          <div
            className="p-10 text-center text-xs text-muted-foreground border border-dashed rounded-xl bg-muted/10"
            data-testid="zero-fabrication-empty-state"
          >
            No records found in this view.
          </div>
        ) : (
          <div className="border border-border/70 rounded-xl overflow-x-auto bg-background/50">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border/70">
                <tr>
                  <th className="py-2.5 px-4">Entity Anchor</th>
                  <th className="py-2.5 px-4">ARR</th>
                  <th className="py-2.5 px-4">Health Score</th>
                  <th className="py-2.5 px-4">Renewal Stage</th>
                  <th className="py-2.5 px-4">BridgeKey</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {displayRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-semibold text-foreground">
                      {rec.title}
                    </td>
                    <td className="py-3 px-4 font-semibold text-foreground">
                      {rec.metric || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                        {rec.stage || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant="secondary"
                        className="text-[10px] py-0 px-2 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      >
                        {rec.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-muted-foreground">
                      spine.{rec.type || "entity"}:{rec.id}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
                        onClick={() =>
                          onOpenTwinWithContext?.({
                            id: rec.id,
                            name: rec.title,
                            type: rec.type,
                          })
                        }
                      >
                        <Bot className="h-3 w-3 mr-1" />
                        Ask Twin
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 text-xs"
                        onClick={() =>
                          onSelectEntity?.({
                            id: rec.id,
                            name: rec.title,
                            type: rec.type,
                          })
                        }
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Document Canvas Teaser / Quick Link ── */}
      <div className="flex items-center justify-between p-4 rounded-xl border border-border/80 bg-card/60">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-indigo-500" />
          <div>
            <h4 className="text-sm font-semibold text-foreground">Collaborative Canvas Document</h4>
            <p className="text-xs text-muted-foreground">
              Document-first block workspace for {currentDomainMeta.label} shared with Spine Twin.
            </p>
          </div>
        </div>

        {onOpenCanvas && (
          <Button
            size="sm"
            variant="outline"
            className="text-xs flex items-center gap-1.5"
            onClick={onOpenCanvas}
          >
            <span>Open Canvas</span>
            <Maximize2 className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );
}
