/**
 * Business Ops Workbench — Canonical Reference Implementation
 *
 * Doctrine: Once the adaptive Business Ops Workbench exists on top of
 * the Projection Layer, every other workbench is a configuration, not a new product.
 *
 * Built from 8 primitives + Projection Engine.
 * Demonstrates the three views: Work, Org, Personal.
 */

import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  Target,
  TrendingUp,
  Users,
  Briefcase,
  AlertTriangle,
  CheckCircle,
  Brain,
  Zap,
  Loader2,
} from "lucide-react";

// Projection Engine
import { useProjection } from "@/lib/projection";
import type { ProjectedModule, ProjectedMetric } from "@/lib/projection";

// Entity hooks (separate from projection — projection decides WHAT to fetch)
import { useSupabaseEntitiesBatch, useSupabaseEntityCounts } from "@/hooks/use-workspace-entities";

// Governance
import { useGovernanceQueue } from "@/hooks/use-governance-queue";

// Workbench Primitives
import {
  MetricTile,
  EntityCard,
  InsightBlock,
  TimelineStream,
  GovernancePanel,
  ActionTile,
  HealthRing,
  OperationalCanvas,
} from "@/components/workbench/primitives";
import type { TimelineEvent, GovernanceItem } from "@/components/workbench/primitives";

// Views
import { OrgView } from "./views/org-view";
import { PersonalView } from "./views/personal-view";

// UI
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/components/ui/utils";

// ─── Helper: Format currency (INR) ─────────────────────────────────────────────

function formatINR(value: number): string {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(1)}Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(1)}L`;
  return `₹${value.toLocaleString()}`;
}

// ─── View Components ───────────────────────────────────────────────────────────

function WorkView({
  metrics,
  entityTypes,
  modules,
  canAct,
  canApprove,
}: {
  metrics: ProjectedMetric[];
  entityTypes: any[];
  modules: ProjectedModule[];
  canAct: boolean;
  canApprove: boolean;
}) {
  const navigate = useNavigate();
  const entityTypeNames = useMemo(() => entityTypes.map((e) => e.name), [entityTypes]);

  // Entity data from Supabase
  const { data: batchData, isLoading: entitiesLoading } = useSupabaseEntitiesBatch(entityTypeNames.slice(0, 4));
  const { counts } = useSupabaseEntityCounts(entityTypeNames.slice(0, 4));

  // Build metric tiles from projection + counts
  const metricTiles = useMemo(() => {
    return metrics.slice(0, 4).map((m) => ({
      ...m,
      value: counts[m.entityType] ?? 0,
      formatted: m.type === "currency" ? formatINR(counts[m.entityType] ?? 0) : String(counts[m.entityType] ?? 0),
    }));
  }, [metrics, counts]);

  // Build entity cards from batch data
  const entityCards = useMemo(() => {
    const cards: any[] = [];
    for (const et of entityTypes.slice(0, 3)) {
      const rows = batchData[et.name] ?? [];
      for (const row of rows.slice(0, 2)) {
        cards.push({
          id: row.id,
          name: row.name || row.account_name || "Untitled",
          entityType: et.label,
          healthScore: row.health_score ?? row.healthScore,
          status: row.status,
          sources: row._sources || [row.source],
          fields: et.allowedFields.slice(0, 3).map((f: string) => ({
            label: f.replace(/_/g, " "),
            value: row[f] ?? "—",
          })),
        });
      }
    }
    return cards;
  }, [batchData, entityTypes]);

  // Simulated insights (will come from L2 in production)
  const insights = useMemo(
    () => [
      {
        id: "1",
        title: "Pipeline velocity slowing",
        description: "3 deals stalled in negotiation for >14 days. Consider escalation.",
        confidence: 87,
        severity: "high" as const,
        entityType: "Deal",
        suggestedAction: "Review stalled deals",
      },
      {
        id: "2",
        title: "ARR at risk",
        description: "2 accounts showing declining health scores. Renewal in 60 days.",
        confidence: 92,
        severity: "critical" as const,
        entityType: "Account",
        suggestedAction: "Schedule health calls",
      },
    ],
    []
  );

  // Simulated timeline (will come from continuity_objects in production)
  const timelineEvents = useMemo(
    () => [
      {
        id: "1",
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        type: "ingest" as const,
        title: "HubSpot sync completed",
        description: "47 contacts, 12 deals ingested and normalized to spine.",
        source: "HubSpot",
      },
      {
        id: "2",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        type: "curate" as const,
        title: "AI proposed 3 opportunities",
        description: "From Gmail threads with Acme Corp, TechStart, and CloudNine.",
        entityName: "Acme Corp",
      },
      {
        id: "3",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        type: "approve" as const,
        title: "Renewal forecast approved",
        description: "Q2 renewal projection updated and written back to Salesforce.",
        actor: "Nirmal",
      },
    ],
    []
  );

  // Real governance items from HITL queue
  const {
    items: governanceItems,
    isLoading: governanceLoading,
    approve,
    reject,
  } = useGovernanceQueue();

  const handleApprove = useCallback(
    async (id: string) => {
      await approve({ id });
    },
    [approve]
  );

  const handleReject = useCallback(
    async (id: string) => {
      await reject({ id, reason: "Rejected from Workbench" });
    },
    [reject]
  );

  const handleEdit = useCallback((id: string) => {
    console.log("[Governance] Edit:", id);
  }, []);

  const handleDefer = useCallback((id: string) => {
    console.log("[Governance] Defer:", id);
  }, []);

  if (entitiesLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricTiles.map((m) => (
          <MetricTile
            key={m.id}
            label={m.label}
            value={m.value}
            formatted={m.formatted}
            icon={<TrendingUp className="w-4 h-4" />}
          />
        ))}
      </div>

      {/* Main Canvas */}
      <OperationalCanvas
        title="Business Operations"
        subtitle="Live projection of your operational reality"
        sections={[
          {
            id: "entities",
            label: "Active Entities",
            width: "half",
            component: (
              <div className="grid grid-cols-1 gap-3">
                {entityCards.map((card) => (
                  <EntityCard
                    key={card.id}
                    id={card.id}
                    name={card.name}
                    entityType={card.entityType}
                    healthScore={card.healthScore}
                    status={card.status}
                    sources={card.sources}
                    fields={card.fields}
                    actions={canAct ? [{ label: "Open", onClick: () => navigate(`/work/entity/${card.id}`) }] : []}
                  />
                ))}
                {entityCards.length === 0 && (
                  <div className="text-center py-8 text-xs text-muted-foreground">
                    No entities yet. Connect a source to begin ingestion.
                  </div>
                )}
              </div>
            ),
          },
          {
            id: "insights",
            label: "AI Insights",
            width: "half",
            component: (
              <div className="flex flex-col gap-3">
                {insights.map((insight) => (
                  <InsightBlock
                    key={insight.id}
                    id={insight.id}
                    title={insight.title}
                    description={insight.description}
                    confidence={insight.confidence}
                    severity={insight.severity}
                    entityType={insight.entityType}
                    suggestedAction={canAct ? insight.suggestedAction : undefined}
                    onAction={canAct ? () => console.log("[Insight] Action:", insight.id) : undefined}
                  />
                ))}
              </div>
            ),
          },
          {
            id: "timeline",
            label: "Continuity",
            width: "half",
            component: <TimelineStream events={timelineEvents} maxItems={5} />,
          },
          {
            id: "governance",
            label: "Governance Queue",
            width: "half",
            component: canApprove ? (
              <GovernancePanel
                items={governanceItems}
                onApprove={handleApprove}
                onReject={handleReject}
                onEdit={handleEdit}
                onDefer={handleDefer}
              />
            ) : (
              <div className="text-center py-8 text-xs text-muted-foreground">
                Governance queue visible to owners, admins, and managers only.
              </div>
            ),
          },
        ]}
      />

      {/* Quick Nav */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {modules.slice(0, 7).map((mod) => (
          <Button
            key={mod.id}
            variant="outline"
            className="h-auto py-3 px-4 flex flex-col items-center gap-2 text-xs"
            onClick={() => navigate(mod.path)}
          >
            <Target className="w-4 h-4" />
            <span className="text-center leading-tight">{mod.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

// ─── Main Workbench Component ──────────────────────────────────────────────────

export function BizOpsWorkbench() {
  const { user, tenant, modules, entityTypes, metrics, canAct, canApprove, isLoading, error } = useProjection();
  const [activeTab, setActiveTab] = useState("work");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-2">
          <AlertTriangle className="w-8 h-8 text-destructive mx-auto" />
          <p className="text-sm text-muted-foreground">Projection failed</p>
          <p className="text-xs text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 pt-6 pb-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Business Ops</h1>
            <p className="text-sm text-muted-foreground">
              {tenant.industryVertical} · {user.department} · {user.role}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <HealthRing
              label="System Health"
              score={94}
              size={60}
              strokeWidth={4}
              status="healthy"
              sublabel="3 sources synced"
            />
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="px-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="work">My Department</TabsTrigger>
            <TabsTrigger value="org">Organization</TabsTrigger>
            <TabsTrigger value="personal">Personal</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="work" className="flex-1 overflow-y-auto mt-0">
          <WorkView
            metrics={metrics}
            entityTypes={entityTypes}
            modules={modules}
            canAct={canAct}
            canApprove={canApprove}
          />
        </TabsContent>

        <TabsContent value="org" className="flex-1 overflow-y-auto mt-0">
          <OrgView />
        </TabsContent>

        <TabsContent value="personal" className="flex-1 overflow-y-auto mt-0">
          <PersonalView />
        </TabsContent>
      </Tabs>
    </div>
  );
}
