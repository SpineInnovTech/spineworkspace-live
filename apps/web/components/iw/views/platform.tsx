"use client";

import {
  Bot,
  Boxes,
  Brain,
  Cable,
  Database,
  GitBranch,
  Landmark,
  Plug,
  Rocket,
  Sparkles,
  Store,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

import { RealGovernanceView } from "./governance-view";

import { RealAiModelsView } from "./ai-models-view";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CardGrid,
  DataTable,
  EntityCard,
  PageHeader,
  Stat,
  StatRow,
  StatusBadge,
} from "@/components/iw/primitives";
import {
  CANONICAL_MODULES,
  COMPONENT_HABITATS,
  EXCAVATION_DOMAIN_MATRIX,
  EXCAVATION_WORLDS,
  INVENTORY_CAPABILITIES,
  INVENTORY_CONNECTORS,
  LAYOUT_SHELLS,
  MODULE_MAP,
  PLATFORM_APPS,
  PLATFORM_INVENTORY_SUMMARY,
  ROUTE_GROUPS,
  SHARED_PACKAGES,
  TAGGED_EXCAVATION_WORLDS,
  type InventorySource,
  type InventoryStatus,
} from "@/components/iw/config/platform-inventory";
import {
  BACKEND_SPINE_TABLES,
  FRONTEND_BACKEND_TABLE_MAP,
  SPINE_TABLE_MAP_SUMMARY,
} from "@/components/iw/config/spine-table-map";
import { SURFACE_BACKEND_CONTRACTS } from "@/components/iw/config/surface-backend-contracts";

function inventoryTone(status: InventoryStatus): "positive" | "neutral" | "warning" | "negative" {
  switch (status) {
    case "keep":
      return "positive";
    case "review":
      return "warning";
    case "missing":
      return "negative";
    default:
      return "neutral";
  }
}

function sourceLabel(source: InventorySource) {
  return source === "consolidation-map" ? "Inventory mapped" : "Spec mapped";
}

/* ------------------------------ Integration Manager ------------------------------ */

function IntegrationManagerView() {
  return (
    <>
      <PageHeader
        title="Integration Manager"
        description="Connection metadata, continuity, and health. Credentials stay with the identity provider."
        actions={<Button>Add connection</Button>}
      />
      <StatRow>
        <Stat label="Connected Systems" value="18" hint="across 4 domains" />
        <Stat label="Healthy" value="16" hint="validated in last hour" />
        <Stat label="Degraded" value="1" hint="rate-limited, backoff active" />
        <Stat label="Needs Reauth" value="1" hint="token refresh failed" />
      </StatRow>
      <DataTable
        caption="Connections"
        columns={[
          { key: "connection", label: "Connection" },
          { key: "provider", label: "Credential Provider", className: "hidden md:table-cell" },
          { key: "capabilities", label: "Capabilities", className: "hidden lg:table-cell" },
          { key: "validated", label: "Last Validated" },
          { key: "health", label: "Health" },
        ]}
        rows={[
          {
            connection: "salesforce-primary",
            provider: "Descope",
            capabilities: "crm.read, crm.write",
            validated: "4m ago",
            health: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            connection: "github-primary",
            provider: "Descope",
            capabilities: "repo.read, repo.write",
            validated: "6m ago",
            health: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            connection: "gmail-workspace",
            provider: "Descope",
            capabilities: "mail.read, mail.link",
            validated: "11m ago",
            health: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            connection: "hubspot-marketing",
            provider: "Descope",
            capabilities: "crm.read",
            validated: "1h ago",
            health: <StatusBadge tone="warning">Rate limited</StatusBadge>,
          },
          {
            connection: "netsuite-finance",
            provider: "Descope",
            capabilities: "erp.read",
            validated: "2d ago",
            health: <StatusBadge tone="negative">Reauth needed</StatusBadge>,
          },
          {
            connection: "zendesk-support",
            provider: "Descope",
            capabilities: "ticket.read",
            validated: "9m ago",
            health: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
        ]}
      />
    </>
  );
}

/* ------------------------------ Connector Marketplace ------------------------------ */

function ConnectorMarketplaceView() {
  const crmConnectors = INVENTORY_CONNECTORS.filter((connector) => connector.category === "CRM");
  const workflowConnectors = INVENTORY_CONNECTORS.filter((connector) =>
    ["Comms", "Work", "Dev"].includes(connector.category)
  );
  const dataConnectors = INVENTORY_CONNECTORS.filter((connector) =>
    ["Data", "Finance"].includes(connector.category)
  );
  const oauthCount = INVENTORY_CONNECTORS.filter((connector) => connector.tier === "OAuth").length;
  const importCount = INVENTORY_CONNECTORS.filter(
    (connector) => connector.tier === "Import"
  ).length;
  const webhookCount = INVENTORY_CONNECTORS.filter(
    (connector) => connector.tier === "Webhook"
  ).length;

  const renderConnectorGrid = (connectors: typeof INVENTORY_CONNECTORS) => (
    <CardGrid>
      {connectors.map((connector) => (
        <EntityCard
          key={connector.name}
          icon={Store}
          title={connector.name}
          description={connector.description}
          meta={`${connector.capabilityCount} capabilities · ${connector.tier} · ${connector.status.toUpperCase()}`}
          status={sourceLabel(connector.source)}
          tone={inventoryTone(connector.status)}
          action="Inspect"
        />
      ))}
    </CardGrid>
  );

  return (
    <>
      <PageHeader
        title="Connector Marketplace"
        description="Certified connectors plus local inventory contracts that can be routed into any projection workbench."
      />
      <StatRow>
        <Stat
          label="Connector Contracts"
          value={String(PLATFORM_INVENTORY_SUMMARY.connectors)}
          hint="mapped to worktree contracts + canonical spec"
        />
        <Stat label="OAuth First" value={String(oauthCount)} hint="default activation path" />
        <Stat label="Import Paths" value={String(importCount)} hint="first-session value path" />
        <Stat
          label="Webhook Ready"
          value={String(webhookCount)}
          hint="advanced controlled ingest"
        />
      </StatRow>
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="crm">CRM</TabsTrigger>
          <TabsTrigger value="workflow">Workflow</TabsTrigger>
          <TabsTrigger value="data">Data & Finance</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          {renderConnectorGrid(INVENTORY_CONNECTORS)}
        </TabsContent>
        <TabsContent value="crm" className="mt-4">
          {renderConnectorGrid(crmConnectors)}
        </TabsContent>
        <TabsContent value="workflow" className="mt-4">
          {renderConnectorGrid(workflowConnectors)}
        </TabsContent>
        <TabsContent value="data" className="mt-4">
          {renderConnectorGrid(dataConnectors)}
        </TabsContent>
      </Tabs>
    </>
  );
}

/* ------------------------------ Activation Hub ------------------------------ */

const activationSteps = [
  { step: "Workspace created", done: true },
  { step: "Identity provider connected", done: true },
  { step: "First connector authorized", done: true },
  { step: "First data flow validated", done: true },
  { step: "Entity resolution completed", done: true },
  { step: "Twin activation threshold reached", done: false },
  { step: "First governed capability run", done: false },
];

function ActivationHubView() {
  const done = activationSteps.filter((s) => s.done).length;
  return (
    <>
      <PageHeader
        title="Activation Hub"
        description="Guided activation sequence from empty workspace to operational Twin."
      />
      <StatRow>
        <Stat
          label="Workspace Apps"
          value={String(PLATFORM_INVENTORY_SUMMARY.apps)}
          hint="reusable runtime surfaces"
        />
        <Stat
          label="Shared Packages"
          value={String(PLATFORM_INVENTORY_SUMMARY.packages)}
          hint="types, ui, lib, config"
        />
        <Stat
          label="Canonical Modules"
          value={String(PLATFORM_INVENTORY_SUMMARY.modules)}
          hint="Loader → Normalize → Think → Act → Govern"
        />
        <Stat
          label="Tagged Worlds"
          value={String(PLATFORM_INVENTORY_SUMMARY.taggedWorlds)}
          hint="active local ecosystems under excavation"
        />
      </StatRow>
      <Card>
        <CardHeader>
          <CardTitle>Customer Zero Workspace</CardTitle>
          <CardDescription>
            {done} of {activationSteps.length} activation steps complete
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Progress
            value={(done / activationSteps.length) * 100}
            aria-label="Activation progress"
          />
          <div className="flex flex-col gap-2">
            {activationSteps.map((s, i) => (
              <div key={i} className="flex items-center gap-3 rounded-md border px-3 py-2.5">
                <div
                  className={
                    s.done
                      ? "size-2 rounded-full bg-primary"
                      : "size-2 rounded-full bg-muted-foreground/40"
                  }
                  aria-hidden="true"
                />
                <span className={s.done ? "text-sm" : "text-sm text-muted-foreground"}>
                  {s.step}
                </span>
                {s.done ? (
                  <StatusBadge tone="positive">Done</StatusBadge>
                ) : (
                  <StatusBadge tone="neutral">Pending</StatusBadge>
                )}
              </div>
            ))}
          </div>
          <Button className="self-start">
            <Rocket data-icon="inline-start" aria-hidden="true" />
            Continue activation
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Reusable inventory imported</CardTitle>
          <CardDescription>
            This workspace now maps inventory directly to local worktree assets so routing stays
            inside one folder model.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 xl:grid-cols-4">
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center gap-2">
              <Rocket className="size-4 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium">Apps</span>
            </div>
            <div className="flex flex-col gap-2">
              {PLATFORM_APPS.map((app) => (
                <div key={app.name} className="rounded-md border bg-secondary/20 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{app.name}</span>
                    <StatusBadge tone={inventoryTone(app.status)}>{app.status}</StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{app.location}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center gap-2">
              <Boxes className="size-4 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium">Shared packages</span>
            </div>
            <div className="flex flex-col gap-2">
              {SHARED_PACKAGES.map((pkg) => (
                <div key={pkg.name} className="rounded-md border bg-secondary/20 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{pkg.name}</span>
                    <StatusBadge tone={inventoryTone(pkg.status)}>{pkg.status}</StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{pkg.location}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center gap-2">
              <GitBranch className="size-4 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium">Canonical modules</span>
            </div>
            <div className="flex flex-col gap-2">
              {CANONICAL_MODULES.map((module) => (
                <div key={module.id} className="rounded-md border bg-secondary/20 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{module.label}</span>
                    <StatusBadge tone={inventoryTone(module.status)}>
                      {sourceLabel(module.source)}
                    </StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{module.location}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center gap-2">
              <Database className="size-4 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium">Folder worlds</span>
            </div>
            <div className="flex flex-col gap-2">
              {TAGGED_EXCAVATION_WORLDS.map((world) => (
                <div key={world.name} className="rounded-md border bg-secondary/20 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{world.name}</span>
                    <StatusBadge tone={inventoryTone(world.status)}>{world.status}</StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {world.root} · {world.directories} dirs · {world.files} files
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Worktree habitats mapped</CardTitle>
          <CardDescription>
            Local route groups, shell boundaries, and component habitats are mapped as first-class
            operational inventory.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-sm font-medium">Route groups</span>
              <StatusBadge tone="positive">{PLATFORM_INVENTORY_SUMMARY.routeGroups}</StatusBadge>
            </div>
            <div className="flex flex-col gap-2">
              {ROUTE_GROUPS.map((group) => (
                <div key={group.group} className="rounded-md border bg-secondary/20 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{group.group}</span>
                    <StatusBadge tone={inventoryTone(group.status)}>{group.status}</StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{group.layout}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-sm font-medium">Layout shells</span>
              <StatusBadge tone="positive">{PLATFORM_INVENTORY_SUMMARY.layoutShells}</StatusBadge>
            </div>
            <div className="flex flex-col gap-2">
              {LAYOUT_SHELLS.map((shell) => (
                <div key={shell.name} className="rounded-md border bg-secondary/20 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{shell.name}</span>
                    <StatusBadge tone={inventoryTone(shell.status)}>{shell.status}</StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{shell.file}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-sm font-medium">Component habitats</span>
              <StatusBadge tone="positive">
                {PLATFORM_INVENTORY_SUMMARY.componentHabitats}
              </StatusBadge>
            </div>
            <div className="flex flex-wrap gap-2">
              {COMPONENT_HABITATS.map((habitat) => (
                <Badge key={habitat.name} variant="secondary">
                  {habitat.name}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Deep folder worlds</CardTitle>
          <CardDescription>
            End-to-end excavation across the active workspace worlds and their sub-habitats.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {EXCAVATION_WORLDS.map((world) => (
            <div key={world.name} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{world.name}</span>
                <StatusBadge tone={inventoryTone(world.status)}>{world.status}</StatusBadge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {world.root} · {world.directories} directories · {world.files} files
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {world.highlights.map((highlight) => (
                  <Badge key={highlight} variant="outline" className="text-[10px]">
                    {highlight}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Tagged world domain matrix</CardTitle>
          <CardDescription>
            Subfolder-level coverage across the tagged local worlds, mapped by operational domain.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-lg border p-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Tagged worlds
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {PLATFORM_INVENTORY_SUMMARY.taggedWorlds}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Domain matrices
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {PLATFORM_INVENTORY_SUMMARY.excavationDomains}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Full coverage domains
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {PLATFORM_INVENTORY_SUMMARY.fullCoverageDomains}
              </p>
            </div>
          </div>
          <DataTable
            caption="Tagged local world domain matrix"
            columns={[
              { key: "domain", label: "Domain" },
              { key: "surfaces", label: "Key Surfaces", className: "hidden md:table-cell" },
              { key: "coverage", label: "Coverage" },
              { key: "status", label: "Status" },
            ]}
            rows={EXCAVATION_DOMAIN_MATRIX.map((domain) => ({
              domain: (
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{domain.name}</span>
                  <span className="text-xs text-muted-foreground">{domain.purpose}</span>
                </div>
              ),
              surfaces: (
                <div className="flex flex-wrap gap-1">
                  {domain.keySurfaces.map((surface) => (
                    <Badge key={surface} variant="outline" className="text-[10px]">
                      {surface}
                    </Badge>
                  ))}
                </div>
              ),
              coverage: (
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium tabular-nums">
                    {domain.presentWorldRoots.length}/{PLATFORM_INVENTORY_SUMMARY.taggedWorlds}{" "}
                    worlds
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {domain.presentWorldRoots.map((worldRoot) => (
                      <Badge key={worldRoot} variant="secondary" className="text-[10px]">
                        {worldRoot.replace(/\/$/, "")}
                      </Badge>
                    ))}
                  </div>
                </div>
              ),
              status: (
                <StatusBadge tone={inventoryTone(domain.status)}>{domain.status}</StatusBadge>
              ),
            }))}
          />
        </CardContent>
      </Card>
    </>
  );
}

/* ------------------------------ Capability Manager ------------------------------ */

function CapabilityManagerView() {
  return (
    <>
      <PageHeader
        title="Capability Manager"
        description="Registry of governed actions with scopes, runtime bindings, and local source anchors for cross-projection reuse."
        actions={<Button variant="outline">Register capability</Button>}
      />
      <StatRow>
        <Stat
          label="Capability Families"
          value={String(PLATFORM_INVENTORY_SUMMARY.modules)}
          hint="canonical module groups"
        />
        <Stat
          label="Registered Capabilities"
          value={String(PLATFORM_INVENTORY_SUMMARY.capabilities)}
          hint="mapped into the workbench"
        />
        <Stat
          label="Source Anchors"
          value={String(PLATFORM_INVENTORY_SUMMARY.capabilities)}
          hint="every item traces to local worktree inventory"
        />
        <Stat
          label="Projection Reach"
          value={String(PLATFORM_INVENTORY_SUMMARY.projections)}
          hint="canonical workbench coverage"
        />
      </StatRow>
      <DataTable
        caption="Capability registry"
        columns={[
          { key: "capability", label: "Capability" },
          { key: "module", label: "Module", className: "hidden md:table-cell" },
          { key: "reusedBy", label: "Reused By", className: "hidden lg:table-cell" },
          { key: "approval", label: "Approval" },
          { key: "status", label: "Status" },
        ]}
        rows={INVENTORY_CAPABILITIES.map((capability) => {
          const module = MODULE_MAP[capability.moduleId];
          const approvalTone =
            capability.approval === "Human"
              ? "warning"
              : capability.approval === "Auto"
                ? "positive"
                : "neutral";
          const stateTone =
            capability.state === "Restricted"
              ? "warning"
              : capability.state === "Preview"
                ? "neutral"
                : "positive";

          return {
            capability: (
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs">{capability.name}</span>
                <span className="text-xs text-muted-foreground">{capability.sourcePath}</span>
              </div>
            ),
            module: (
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">{module.label}</span>
                <span className="text-xs text-muted-foreground">
                  {capability.target} · {capability.scopes.join(", ")}
                </span>
              </div>
            ),
            reusedBy: (
              <div className="flex flex-wrap gap-1">
                {capability.projections.slice(0, 3).map((projection) => (
                  <Badge key={projection} variant="secondary" className="capitalize">
                    {projection.replaceAll("-", " ")}
                  </Badge>
                ))}
                {capability.projections.length > 3 ? (
                  <Badge variant="outline">+{capability.projections.length - 3}</Badge>
                ) : null}
              </div>
            ),
            approval: <StatusBadge tone={approvalTone}>{capability.approval}</StatusBadge>,
            status: <StatusBadge tone={stateTone}>{capability.state}</StatusBadge>,
          };
        })}
      />
    </>
  );
}

/* ------------------------------ MCP Pool ------------------------------ */

function McpPoolView() {
  return (
    <>
      <PageHeader
        title="MCP Pool"
        description="Capability routing and provider dispatch. All AI access flows through governed tool contracts."
      />
      <StatRow>
        <Stat label="Registered Servers" value="7" hint="4 internal, 3 provider" />
        <Stat label="Tool Invocations Today" value="1,284" delta="+22%" hint="vs daily avg" />
        <Stat label="P95 Latency" value="240ms" hint="within SLO" />
        <Stat label="Failed Dispatches" value="0.4%" hint="auto-retried" />
      </StatRow>
      <CardGrid>
        <EntityCard
          icon={Cable}
          title="Provider Management MCP"
          description="Resolves authorization refs to temporary credentials via the Descope adapter."
          meta="3 tools · 38/38 tests"
          status="Healthy"
          tone="positive"
          action="Inspect"
        />
        <EntityCard
          icon={Cable}
          title="Workspace MCP"
          description="Workspace context, entity lookups, and projection queries."
          meta="9 tools"
          status="Healthy"
          tone="positive"
          action="Inspect"
        />
        <EntityCard
          icon={Cable}
          title="Integration MCP"
          description="Connector dispatch with tenant-scoped rate limiting."
          meta="12 tools"
          status="Healthy"
          tone="positive"
          action="Inspect"
        />
        <EntityCard
          icon={Cable}
          title="Memory MCP"
          description="Governed memory search, retrieval, and promotion candidates."
          meta="6 tools"
          status="Healthy"
          tone="positive"
          action="Inspect"
        />
        <EntityCard
          icon={Cable}
          title="Artifact MCP"
          description="Artifact fetch, extraction status, and summarization."
          meta="5 tools"
          status="Degraded"
          tone="warning"
          action="Inspect"
        />
        <EntityCard
          icon={Cable}
          title="Search MCP"
          description="Semantic and keyword retrieval across governed indexes."
          meta="4 tools"
          status="Healthy"
          tone="positive"
          action="Inspect"
        />
      </CardGrid>
    </>
  );
}

/* ------------------------------ AI Models ------------------------------ */

function AiModelsView() {
  return (
    <>
      <PageHeader
        title="AI Models"
        description="Model routing via the AI Gateway. No model ever touches the fortress layer directly."
      />
      <DataTable
        caption="Model registry"
        columns={[
          { key: "model", label: "Model" },
          { key: "role", label: "Assigned Role", className: "hidden md:table-cell" },
          { key: "tokens", label: "Tokens (30d)" },
          { key: "cost", label: "Cost (30d)", className: "hidden lg:table-cell" },
          { key: "status", label: "Status" },
        ]}
        rows={[
          {
            model: "Reasoning · Frontier",
            role: "Twin planning, governance analysis",
            tokens: "48M",
            cost: "$412",
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            model: "General · Fast",
            role: "Summaries, drafts, extraction",
            tokens: "212M",
            cost: "$186",
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            model: "Embeddings",
            role: "Semantic index, memory retrieval",
            tokens: "890M",
            cost: "$74",
            status: <StatusBadge tone="positive">Active</StatusBadge>,
          },
          {
            model: "Vision",
            role: "Artifact extraction, image understanding",
            tokens: "9M",
            cost: "$38",
            status: <StatusBadge tone="neutral">Standby</StatusBadge>,
          },
        ]}
      />
      <Card>
        <CardHeader>
          <CardTitle>Routing Policy</CardTitle>
          <CardDescription>How requests are matched to models</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {[
            { label: "Prefer fast model for sub-2K token tasks", on: true },
            { label: "Escalate to frontier model on low confidence", on: true },
            { label: "Allow provider fallback on rate limits", on: true },
            { label: "Log all prompts to audit store", on: true },
          ].map((rule, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-md border px-3 py-2.5"
            >
              <span className="text-sm">{rule.label}</span>
              <Switch defaultChecked={rule.on} aria-label={rule.label} />
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

/* ------------------------------ Knowledge ------------------------------ */

function KnowledgeView() {
  return (
    <>
      <PageHeader
        title="Knowledge"
        description="The organizational knowledge plane: sources, indexes, and coverage."
      />
      <StatRow>
        <Stat label="Indexed Artifacts" value="14,208" delta="+340" hint="this week" />
        <Stat label="Vector Index Size" value="2.1M" hint="embeddings" />
        <Stat label="Extraction Backlog" value="42" hint="processing" />
        <Stat label="Coverage" value="96%" hint="of connected sources" />
      </StatRow>
      <CardGrid>
        <EntityCard
          icon={Database}
          title="Documents"
          description="Contracts, decks, and files from connected drives and uploads."
          meta="6,412 items"
          status="Indexed"
          tone="positive"
          action="Browse"
        />
        <EntityCard
          icon={Database}
          title="Email & Messages"
          description="Linked communications with entity association and redaction."
          meta="5,120 items"
          status="Indexed"
          tone="positive"
          action="Browse"
        />
        <EntityCard
          icon={Database}
          title="Meeting Transcripts"
          description="Conferencing transcripts with speaker attribution."
          meta="1,844 items"
          status="Indexed"
          tone="positive"
          action="Browse"
        />
        <EntityCard
          icon={Database}
          title="Web Content"
          description="Approved external sources on a scheduled crawl."
          meta="832 items"
          status="Partial"
          tone="warning"
          action="Configure"
        />
      </CardGrid>
    </>
  );
}

/* ------------------------------ Memory & Continuity ------------------------------ */

function MemoryContinuityView() {
  return (
    <>
      <PageHeader
        title="Memory & Continuity"
        description="Four memory scopes with governed promotion. Continuity survives sessions, users, and providers."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            scope: "Personal Memory",
            count: "128",
            desc: "Owner-only. Never auto-promoted.",
            icon: Brain,
          },
          {
            scope: "User Memory",
            count: "412",
            desc: "Org-associated working context.",
            icon: Brain,
          },
          {
            scope: "Work Memory",
            count: "1,036",
            desc: "Scoped to accounts, projects, cases.",
            icon: Brain,
          },
          {
            scope: "Organization Memory",
            count: "287",
            desc: "Approved institutional knowledge.",
            icon: Brain,
          },
        ].map((m, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex size-9 items-center justify-center rounded-md border bg-secondary">
                <m.icon className="size-4 text-primary" aria-hidden="true" />
              </div>
              <CardTitle className="text-sm">{m.scope}</CardTitle>
              <CardDescription className="leading-relaxed">{m.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-2xl font-semibold tabular-nums">{m.count}</span>
              <span className="ml-2 text-xs text-muted-foreground">active records</span>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Promotion Queue
        </h2>
        <DataTable
          caption="Memory promotion queue"
          columns={[
            { key: "memory", label: "Candidate Memory" },
            { key: "from", label: "From Scope" },
            { key: "to", label: "To Scope" },
            { key: "confidence", label: "Confidence", className: "hidden md:table-cell" },
            { key: "status", label: "Status" },
          ]}
          rows={[
            {
              memory: "Acme prefers quarterly billing",
              from: "Work",
              to: "Organization",
              confidence: "0.94",
              status: <StatusBadge tone="warning">Awaiting approval</StatusBadge>,
            },
            {
              memory: "Renewal escalation contact updated",
              from: "User",
              to: "Work",
              confidence: "0.91",
              status: <StatusBadge tone="warning">Awaiting approval</StatusBadge>,
            },
            {
              memory: "Support SLA interpretation for Tier 2",
              from: "Work",
              to: "Organization",
              confidence: "0.88",
              status: <StatusBadge tone="neutral">Evidence review</StatusBadge>,
            },
          ]}
        />
      </div>
    </>
  );
}

/* ------------------------------ Automation ------------------------------ */

function AutomationView() {
  return (
    <>
      <PageHeader
        title="Automation"
        description="Scheduled tasks and event-driven workflows with governed execution."
        actions={<Button>New automation</Button>}
      />
      <CardGrid>
        <EntityCard
          icon={Zap}
          title="Weekly Docs Maintenance"
          description="Reviews the canonical documentation set every Monday morning, Asia/Kolkata."
          meta="Weekly · Mon 9:00"
          status="Active"
          tone="positive"
          action="Edit"
        />
        <EntityCard
          icon={Zap}
          title="Nightly Connector Sync"
          description="Syncs all 18 connectors with drift detection and retry policies."
          meta="Daily · 2:00 AM"
          status="Active"
          tone="positive"
          action="Edit"
        />
        <EntityCard
          icon={Zap}
          title="Renewal Risk Scan"
          description="Twin evaluates health signals across managed accounts and drafts plans."
          meta="Daily · 6:00 AM"
          status="Active"
          tone="positive"
          action="Edit"
        />
        <EntityCard
          icon={Zap}
          title="Memory Promotion Review"
          description="Bundles candidate memories for human review with evidence attached."
          meta="Weekly · Fri 4:00 PM"
          status="Active"
          tone="positive"
          action="Edit"
        />
        <EntityCard
          icon={Zap}
          title="Stale Entity Archive"
          description="Flags entities with 18+ months of inactivity for archival approval."
          meta="Monthly · 1st"
          status="Paused"
          tone="neutral"
          action="Resume"
        />
        <EntityCard
          icon={Bot}
          title="Inbox Triage Assistant"
          description="Twin pre-classifies inbox items by urgency and required authority."
          meta="Continuous"
          status="Active"
          tone="positive"
          action="Edit"
        />
      </CardGrid>
    </>
  );
}

/* ------------------------------ Pipelines ------------------------------ */

function PipelinesView() {
  return (
    <>
      <PageHeader
        title="Pipelines"
        description="Data movement from connectors through normalization into the Spine and projections."
      />
      <DataTable
        caption="Pipeline runs"
        columns={[
          { key: "pipeline", label: "Pipeline" },
          { key: "stage", label: "Stage", className: "hidden md:table-cell" },
          { key: "records", label: "Records" },
          { key: "lastRun", label: "Last Run", className: "hidden lg:table-cell" },
          { key: "status", label: "Status" },
        ]}
        rows={[
          {
            pipeline: "Salesforce → Spine",
            stage: "Entity resolution",
            records: "2,340",
            lastRun: "12m ago",
            status: <StatusBadge tone="positive">Succeeded</StatusBadge>,
          },
          {
            pipeline: "Gmail → Artifact Fabric",
            stage: "Extraction",
            records: "486",
            lastRun: "25m ago",
            status: <StatusBadge tone="positive">Succeeded</StatusBadge>,
          },
          {
            pipeline: "Zendesk → Signals",
            stage: "Normalization",
            records: "1,092",
            lastRun: "31m ago",
            status: <StatusBadge tone="positive">Succeeded</StatusBadge>,
          },
          {
            pipeline: "Spine → Redis Projections",
            stage: "Projection build",
            records: "8,204",
            lastRun: "5m ago",
            status: <StatusBadge tone="positive">Succeeded</StatusBadge>,
          },
          {
            pipeline: "NetSuite → Spine",
            stage: "Ingestion",
            records: "—",
            lastRun: "2d ago",
            status: <StatusBadge tone="negative">Auth failed</StatusBadge>,
          },
          {
            pipeline: "Artifacts → Vector Index",
            stage: "Embedding",
            records: "340",
            lastRun: "18m ago",
            status: <StatusBadge tone="warning">Backlog</StatusBadge>,
          },
        ]}
      />
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <GitBranch className="size-3.5" aria-hidden="true" />
        Change propagation: Canonical Fortress → Projection Plane → Governed Access Plane
      </div>
    </>
  );
}

/* ------------------------------ Governance ------------------------------ */

function GovernanceView() {
  return (
    <>
      <PageHeader
        title="Governance"
        description="Policies, authorities, and the AI isolation law enforced across the platform."
      />
      <StatRow>
        <Stat label="Active Policies" value="24" hint="3 domains" />
        <Stat label="Auto-Approved (30d)" value="3,412" hint="within policy bounds" />
        <Stat label="Human Reviews (30d)" value="186" hint="avg 2.1h to decision" />
        <Stat label="Policy Violations" value="0" hint="blocked before execution" />
      </StatRow>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Frozen Architectural Laws</CardTitle>
            <CardDescription>Cannot be modified without council approval</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {[
              "No AI runtime may connect directly to the canonical database.",
              "All credentials are temporary, in-memory, and destroyed after use.",
              "Memory promotion to Organization scope requires governance review.",
              "Destructive capabilities always require human approval.",
            ].map((law, i) => (
              <div key={i} className="flex items-start gap-3 rounded-md border px-3 py-2.5">
                <Landmark className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-sm leading-relaxed">{law}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Authority Matrix</CardTitle>
            <CardDescription>Who can grant what</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              caption="Authority matrix"
              columns={[
                { key: "authority", label: "Authority" },
                { key: "grantedBy", label: "Granted By" },
                { key: "mode", label: "Mode" },
              ]}
              rows={[
                {
                  authority: <span className="font-mono text-xs">INTEGRATION_CONNECT</span>,
                  grantedBy: "Workspace Admin",
                  mode: <StatusBadge tone="warning">Human</StatusBadge>,
                },
                {
                  authority: <span className="font-mono text-xs">INTEGRATION_USE</span>,
                  grantedBy: "Policy Engine",
                  mode: <StatusBadge tone="positive">Auto</StatusBadge>,
                },
                {
                  authority: <span className="font-mono text-xs">MEMORY_PROMOTE</span>,
                  grantedBy: "Governance Council",
                  mode: <StatusBadge tone="warning">Human</StatusBadge>,
                },
                {
                  authority: <span className="font-mono text-xs">ENTITY_ARCHIVE</span>,
                  grantedBy: "Workspace Admin",
                  mode: <StatusBadge tone="warning">Human</StatusBadge>,
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Frontend ↔ Backend table contracts</CardTitle>
          <CardDescription>
            One primary backend table per frontend surface, with supporting tables for context,
            governance, and memory continuity.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="rounded-lg border p-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Frontend surfaces
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {SPINE_TABLE_MAP_SUMMARY.frontendSurfaces}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Backend tables
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {SPINE_TABLE_MAP_SUMMARY.backendTables}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Mapped surfaces
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {SPINE_TABLE_MAP_SUMMARY.mappedSurfaces}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">JSONB tables</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {SPINE_TABLE_MAP_SUMMARY.jsonbTables}
              </p>
            </div>
          </div>
          <DataTable
            caption="Frontend to backend table map"
            columns={[
              { key: "surface", label: "Frontend Surface" },
              { key: "primaryTable", label: "Primary Table" },
              { key: "supporting", label: "Supporting Tables", className: "hidden lg:table-cell" },
              { key: "lineage", label: "Lineage", className: "hidden md:table-cell" },
              { key: "writes", label: "Mode" },
            ]}
            rows={FRONTEND_BACKEND_TABLE_MAP.map((mapping) => ({
              surface: (
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{mapping.navLabel}</span>
                  <span className="text-xs text-muted-foreground">{mapping.navId}</span>
                </div>
              ),
              primaryTable: (
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-xs">{mapping.primaryTable}</span>
                  <span className="text-[11px] text-muted-foreground">{mapping.surfaceType}</span>
                </div>
              ),
              supporting: (
                <div className="flex flex-wrap gap-1">
                  {mapping.supportingTables.map((table) => (
                    <Badge
                      key={`${mapping.navId}:${table}`}
                      variant="secondary"
                      className="font-mono text-[10px]"
                    >
                      {table}
                    </Badge>
                  ))}
                </div>
              ),
              lineage: (
                <span className="text-xs text-muted-foreground">{mapping.eventLineage}</span>
              ),
              writes:
                mapping.writes === "read/write" ? (
                  <StatusBadge tone="warning">Read / Write</StatusBadge>
                ) : (
                  <StatusBadge tone="neutral">Read</StatusBadge>
                ),
            }))}
          />
          <DataTable
            caption="Surface backend contracts"
            columns={[
              { key: "surface", label: "Surface" },
              { key: "route", label: "Route", className: "hidden md:table-cell" },
              { key: "projection", label: "Projection ID" },
              { key: "capabilities", label: "Capabilities", className: "hidden xl:table-cell" },
              { key: "events", label: "Subscribed Events", className: "hidden lg:table-cell" },
              { key: "availability", label: "Availability" },
            ]}
            rows={SURFACE_BACKEND_CONTRACTS.map((contract) => ({
              surface: (
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{contract.navId}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {contract.primaryTable ?? "n/a"}
                  </span>
                </div>
              ),
              route: <span className="font-mono text-xs">{contract.route}</span>,
              projection: <span className="font-mono text-xs">{contract.projectionId}</span>,
              capabilities: (
                <div className="flex flex-wrap gap-1">
                  {contract.requiredCapabilities.map((capability) => (
                    <Badge
                      key={`${contract.navId}:${capability}`}
                      variant="outline"
                      className="font-mono text-[10px]"
                    >
                      {capability}
                    </Badge>
                  ))}
                </div>
              ),
              events: (
                <div className="flex flex-wrap gap-1">
                  {contract.subscribedEvents.map((event) => (
                    <Badge
                      key={`${contract.navId}:${event}`}
                      variant="secondary"
                      className="font-mono text-[10px]"
                    >
                      {event}
                    </Badge>
                  ))}
                </div>
              ),
              availability:
                contract.availability === "mandatory" ? (
                  <StatusBadge tone="positive">Mandatory</StatusBadge>
                ) : (
                  <StatusBadge tone="neutral">Extension</StatusBadge>
                ),
            }))}
          />
          <DataTable
            caption="Backend spine tables"
            columns={[
              { key: "table", label: "Backend Table" },
              { key: "domain", label: "Spine Domain" },
              { key: "payload", label: "Payload" },
              { key: "pk", label: "Primary Key", className: "hidden md:table-cell" },
            ]}
            rows={BACKEND_SPINE_TABLES.map((table) => ({
              table: <span className="font-mono text-xs">{table.table}</span>,
              domain: (
                <Badge variant="outline" className="capitalize">
                  {table.spineDomain}
                </Badge>
              ),
              payload: (
                <StatusBadge tone={table.payload === "jsonb" ? "warning" : "neutral"}>
                  {table.payload}
                </StatusBadge>
              ),
              pk: (
                <span className="font-mono text-xs text-muted-foreground">{table.primaryKey}</span>
              ),
            }))}
          />
        </CardContent>
      </Card>
    </>
  );
}

/* ------------------------------ Observability ------------------------------ */

function ObservabilityView() {
  return (
    <>
      <PageHeader
        title="Observability"
        description="Live health across the runtime: gateway, MCP pool, pipelines, and AI dispatch."
      />
      <StatRow>
        <Stat label="Gateway Uptime" value="99.98%" hint="30-day" />
        <Stat label="Schema Resolution" value="180ms" hint="p95, target <500ms" />
        <Stat label="Open Alerts" value="1" delta="-3" trend="down" hint="since yesterday" />
        <Stat label="Error Rate" value="0.12%" hint="all services" />
      </StatRow>
      <DataTable
        caption="Service health"
        columns={[
          { key: "service", label: "Service" },
          { key: "p95", label: "P95 Latency" },
          { key: "errors", label: "Error Rate", className: "hidden md:table-cell" },
          { key: "throughput", label: "Throughput", className: "hidden lg:table-cell" },
          { key: "status", label: "Status" },
        ]}
        rows={[
          {
            service: "API Gateway",
            p95: "96ms",
            errors: "0.02%",
            throughput: "412 rps",
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            service: "Schema Resolver",
            p95: "180ms",
            errors: "0.00%",
            throughput: "86 rps",
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            service: "MCP Pool",
            p95: "240ms",
            errors: "0.40%",
            throughput: "124 rps",
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
          {
            service: "Artifact Extraction",
            p95: "2.1s",
            errors: "1.8%",
            throughput: "9 rps",
            status: <StatusBadge tone="warning">Backlog</StatusBadge>,
          },
          {
            service: "Projection Builder",
            p95: "340ms",
            errors: "0.05%",
            throughput: "48 rps",
            status: <StatusBadge tone="positive">Healthy</StatusBadge>,
          },
        ]}
      />
    </>
  );
}

export const PLATFORM_VIEWS = {
  "integration-manager": IntegrationManagerView,
  "connector-marketplace": ConnectorMarketplaceView,
  "activation-hub": ActivationHubView,
  "capability-manager": CapabilityManagerView,
  "mcp-pool": McpPoolView,
  "ai-models": AiModelsView,
  knowledge: KnowledgeView,
  "memory-continuity": MemoryContinuityView,
  automation: AutomationView,
  pipelines: PipelinesView,
  governance: GovernanceView,
  observability: ObservabilityView,
};
