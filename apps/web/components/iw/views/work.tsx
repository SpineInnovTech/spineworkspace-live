"use client";

import * as React from "react";

import { useIntentCommand } from "@/components/core/hydration/use-intent-command";
import { useTwinContext } from "@/components/iw/twin/twin-context-provider";

import { Line, LineChart, CartesianGrid, XAxis } from "recharts";
import * as Icons from "lucide-react";
import {
  Bot,
  Boxes,
  ChevronsUpDown,
  ExternalLink,
  Layers3,
  MapPinned,
  ScrollText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, Stat, StatRow, StatusBadge } from "@/components/iw/primitives";
import { HealthBar } from "@/components/iw/dialogs/entity-workspace";
import {
  useWorkspace,
  type WorkspaceView,
  type Article,
  useDepartment,
} from "@/components/iw/state/workspace-store";
import {
  DEPT_MAP,
  TOOL_CATEGORY_COLORS,
  type DepartmentDef,
  type DepartmentId,
} from "@/components/iw/config/department-schema";
import {
  DEPARTMENT_L1_BRIDGES,
  DEPARTMENT_WORKBENCHES,
  INDUSTRY_MAP,
} from "@/components/iw/config/workbench-catalog";
import { getProjectionInventory } from "@/components/iw/config/platform-inventory";
import { useRoleProjection } from "@/components/iw/state/role-context";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { cn } from "@/lib/utils";

function Icon({ name, className }: { name: string; className?: string }) {
  const maybeIcon = (Icons as Record<string, unknown>)[name];
  const Cmp =
    typeof maybeIcon === "function"
      ? (maybeIcon as React.ComponentType<{ className?: string }>)
      : Icons.Circle;
  return <Cmp className={className} aria-hidden="true" />;
}

function RoleSwitcher() {
  const { role, allRoles, dispatch } = useWorkspace();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Bot className="size-4 text-primary" aria-hidden="true" />
          <span className="max-w-40 truncate">{role}</span>
          <ChevronsUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-96 w-64 overflow-y-auto">
        <DropdownMenuLabel>Switch role projection</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {allRoles.map((candidateRole) => (
            <DropdownMenuItem
              key={candidateRole}
              onClick={() => dispatch({ type: "set-role", role: candidateRole })}
            >
              {candidateRole}
              {candidateRole === role ? (
                <Icons.Check className="ml-auto size-4" aria-hidden="true" />
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RoleBanner({ dept }: { dept: DepartmentDef }) {
  const { role } = useWorkspace();
  const { projection } = useRoleProjection();
  const industry = projection ? INDUSTRY_MAP[projection.industry] : null;
  const bridge = DEPARTMENT_L1_BRIDGES[dept.id];

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-primary/25 bg-secondary p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <Bot className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div className="flex flex-col gap-1.5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Projected for <span className="font-medium text-foreground">{role}</span> inside{" "}
              <span className="font-medium text-foreground">{dept.workbenchLabel}</span>.
              {industry ? ` Tuned for ${industry.label}.` : " Tuned from your onboarding context."}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {industry ? <Badge variant="outline">{industry.label}</Badge> : null}
              {projection?.companySize ? (
                <Badge variant="outline">{projection.companySize} employees</Badge>
              ) : null}
              {projection?.useCase ? (
                <Badge variant="outline" className="capitalize">
                  {projection.useCase}
                </Badge>
              ) : null}
              <Badge variant="secondary" className="capitalize">
                {bridge.coverage} L1 bridge
              </Badge>
            </div>
          </div>
        </div>
        <RoleSwitcher />
      </div>
      {dept.crossFunctional.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Cross-functional links:</span>
          {dept.crossFunctional.map((crossFunctionalDept) => (
            <Badge key={crossFunctionalDept} variant="outline" className="gap-1">
              <ExternalLink className="size-2.5" aria-hidden="true" />
              {DEPT_MAP[crossFunctionalDept].workbenchLabel.replace(" Workbench", "")}
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ToolStrip({ dept }: { dept: DepartmentDef }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Aggregated tools
      </span>
      {dept.tools.map((tool) => (
        <span
          key={tool.name}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs",
            TOOL_CATEGORY_COLORS[tool.category] ??
              "border-border bg-secondary text-muted-foreground"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              tool.status === "active" ? "bg-current" : "bg-current/40"
            )}
          />
          {tool.name}
        </span>
      ))}
    </div>
  );
}

function IndustryOverlayCard({ dept }: { dept: DepartmentDef }) {
  const { projection } = useRoleProjection();
  const industry = projection ? INDUSTRY_MAP[projection.industry] : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Industry overlay</CardTitle>
        <CardDescription>
          The same projection workbench renders differently depending on the operating context.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {industry ? (
          <>
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
              <div className="flex items-center gap-2">
                <span className="text-lg" aria-hidden="true">
                  {industry.icon}
                </span>
                <span className="text-sm font-medium">{industry.label}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {industry.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {industry.focusAreas.map((focusArea) => (
                <Badge key={focusArea} variant="secondary">
                  {focusArea}
                </Badge>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            No industry projection selected yet. The projection workbench still uses the canonical
            tables, views, and pages model.
          </p>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">
          {dept.workbenchLabel} stays structurally stable while metrics, Twin emphasis, and live
          views adapt to the selected industry.
        </p>
      </CardContent>
    </Card>
  );
}

function L1CoverageCard({ dept }: { dept: DepartmentDef }) {
  const bridge = DEPARTMENT_L1_BRIDGES[dept.id];
  const l1ViewCount = bridge.domains.reduce(
    (total, domain) => total + (domainRouteManifest[domain]?.length ?? 0),
    0
  );
  const l1Views = bridge.domains.flatMap((domain) =>
    (domainRouteManifest[domain] ?? []).slice(0, 4).map((viewId) => `${domain}/${viewId}`)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>L1 layer mapping</CardTitle>
        <CardDescription>
          This projection workbench is bridged to the reusable L1 view catalog.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Coverage</span>
            <p className="mt-1 text-sm font-medium capitalize">{bridge.coverage}</p>
          </div>
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">L1 Views</span>
            <p className="mt-1 text-sm font-medium">{l1ViewCount}</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{bridge.note}</p>
        <div className="flex flex-wrap gap-2">
          {bridge.domains.map((domain) => (
            <Badge key={domain} variant="outline">
              {domain}
            </Badge>
          ))}
        </div>
        <div className="rounded-lg border p-3">
          <div className="mb-2 flex items-center gap-2">
            <MapPinned className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-medium">Mapped routes</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {l1Views.slice(0, 6).map((view) => (
              <Badge key={view} variant="secondary" className="font-mono text-[11px]">
                {view}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectionAssetsCard({
  dept,
  departmentViews,
  departmentPages,
}: {
  dept: DepartmentDef;
  departmentViews: WorkspaceView[];
  departmentPages: Article[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Views and pages</CardTitle>
        <CardDescription>
          Routed lenses and narrative pages already mapped into {dept.workbenchLabel.toLowerCase()}.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Saved views
            </span>
            <p className="mt-1 text-sm font-medium">{departmentViews.length}</p>
          </div>
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Linked pages
            </span>
            <p className="mt-1 text-sm font-medium">{departmentPages.length}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Layers3 className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-medium">Saved lenses</span>
          </div>
          {departmentViews.slice(0, 3).map((view) => (
            <div key={view.id} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{view.name}</span>
                <StatusBadge tone={view.status === "live" ? "positive" : "warning"}>
                  {view.status}
                </StatusBadge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {view.description}
              </p>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <ScrollText className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-medium">Prepared pages</span>
          </div>
          {departmentPages.slice(0, 2).map((page) => (
            <div key={page.id} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{page.title}</span>
                <Badge variant="outline">{page.status}</Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{page.summary}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function SharedInventoryCard({ dept }: { dept: DepartmentDef }) {
  const inventory = React.useMemo(() => getProjectionInventory(dept.id), [dept.id]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reusable inventory</CardTitle>
        <CardDescription>
          Shared assets already mapped to this projection from local worktree inventory and
          canonical spec.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Modules</span>
            <p className="mt-1 text-sm font-medium">{inventory.modules.length}</p>
          </div>
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Connectors
            </span>
            <p className="mt-1 text-sm font-medium">{inventory.connectors.length}</p>
          </div>
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Capabilities
            </span>
            <p className="mt-1 text-sm font-medium">{inventory.capabilities.length}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Boxes className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-medium">Cross-projection modules</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {inventory.modules.map((module) => (
              <Badge key={module.id} variant="outline">
                {module.label}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Layers3 className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-medium">Mapped connectors</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {inventory.connectors.length > 0 ? (
              inventory.connectors.slice(0, 5).map((connector) => (
                <Badge key={connector.name} variant="secondary">
                  {connector.name}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">
                No connector contract is mapped yet for this projection.
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <ScrollText className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-medium">Governed capabilities</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {inventory.capabilities.slice(0, 4).map((capability) => (
              <Badge key={capability.name} variant="outline" className="font-mono text-[11px]">
                {capability.name}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EntityTable({
  dept,
  departmentViews,
}: {
  dept: DepartmentDef;
  departmentViews: WorkspaceView[];
}) {
  const { entities, dispatch } = useWorkspace();
  const scopedEntityIds = Array.from(new Set(departmentViews.flatMap((view) => view.entityIds)));
  const scopedEntities =
    scopedEntityIds.length > 0
      ? entities.filter((entity) => scopedEntityIds.includes(entity.id))
      : entities;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Projected tables</CardTitle>
        <CardDescription>
          Shared operational records currently surfaced into {dept.workbenchLabel.toLowerCase()}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Record</TableHead>
              <TableHead className="hidden md:table-cell">Owner</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead className="hidden sm:table-cell">Value</TableHead>
              <TableHead>Health</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {scopedEntities.map((entity) => (
              <TableRow
                key={entity.id}
                className="cursor-pointer"
                onClick={() => dispatch({ type: "open-entity", id: entity.id })}
              >
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{entity.name}</span>
                    <span className="text-xs text-muted-foreground">{entity.subtitle}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">
                  {entity.owner}
                </TableCell>
                <TableCell>
                  <StatusBadge tone="neutral">{entity.stage}</StatusBadge>
                </TableCell>
                <TableCell className="hidden tabular-nums sm:table-cell">{entity.value}</TableCell>
                <TableCell>
                  <HealthBar health={entity.health} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(event) => {
                      event.stopPropagation();
                      dispatch({ type: "open-entity", id: entity.id });
                    }}
                  >
                    Open
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

const trendData = [
  { month: "Feb", primary: 420, secondary: 180 },
  { month: "Mar", primary: 510, secondary: 210 },
  { month: "Apr", primary: 480, secondary: 260 },
  { month: "May", primary: 620, secondary: 240 },
  { month: "Jun", primary: 700, secondary: 310 },
  { month: "Jul", primary: 760, secondary: 350 },
];

const trendConfig = {
  primary: { label: "Primary", color: "var(--chart-2)" },
  secondary: { label: "Secondary", color: "var(--chart-1)" },
} satisfies ChartConfig;

function TrendCard({ dept }: { dept: DepartmentDef }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{dept.workbenchLabel} trend</CardTitle>
        <CardDescription>Trailing 6 months, primary metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={trendConfig} className="h-56 w-full">
          <LineChart data={trendData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Line
              dataKey="primary"
              type="natural"
              stroke="var(--color-primary)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              dataKey="secondary"
              type="natural"
              stroke="var(--color-secondary)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

function TwinCapabilitiesCard({ dept }: { dept: DepartmentDef }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Twin capabilities</CardTitle>
        <CardDescription>Available in this workbench, gated by governance</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {dept.twinCapabilities.map((capability) => (
          <Badge key={capability} variant="secondary" className="font-mono text-xs">
            {capability}
          </Badge>
        ))}
      </CardContent>
    </Card>
  );
}

function formatFreshness(timestamp: number | null) {
  if (!timestamp) return "Seeded";
  const diffMinutes = Math.max(1, Math.round((Date.now() - timestamp) / 60_000));
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.round(diffHours / 24)}d ago`;
}

function ProjectionContractCard({
  dept,
  departmentViews,
  departmentPages,
}: {
  dept: DepartmentDef;
  departmentViews: WorkspaceView[];
  departmentPages: Article[];
}) {
  const bridge = DEPARTMENT_L1_BRIDGES[dept.id];
  const freshestTimestamp = [...departmentViews, ...departmentPages].reduce<number | null>(
    (latest, item) => (latest === null || item.updatedAt > latest ? item.updatedAt : latest),
    null
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Projection contract</CardTitle>
        <CardDescription>
          Truth stays shared, Twin stays contextual, and every action keeps its approval and
          execution trace.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Freshness
            </span>
            <p className="mt-1 text-sm font-medium">{formatFreshness(freshestTimestamp)}</p>
          </div>
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Capabilities
            </span>
            <p className="mt-1 text-sm font-medium">{dept.twinCapabilities.length} governed</p>
          </div>
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Execution route
            </span>
            <p className="mt-1 text-sm font-medium">{bridge.coverage} via L1 bridge</p>
          </div>
          <div className="rounded-lg border p-3">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Reconciliation
            </span>
            <p className="mt-1 text-sm font-medium">Required after execution</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Context on click</Badge>
          <Badge variant="outline">Approvals stay explicit</Badge>
          <Badge variant="outline">Provider ack is not closure</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export function ProjectedWorkbench({
  departmentId,
  viewLabel,
}: {
  departmentId?: DepartmentId;
  viewLabel?: string;
}) {
  const roleDepartment = useDepartment();
  const { views, articles } = useWorkspace();
  const { projection } = useRoleProjection();
  const dept = departmentId ? DEPT_MAP[departmentId] : roleDepartment;
  const [tab, setTab] = React.useState("database");
  const [selectedRow, setSelectedRow] = React.useState<string | null>(null);

  // Connect Intent Command Path
  const { executeCommand, isExecuting } = useIntentCommand(`workbench:${dept.id}`);

  // Connect Twin Context
  const twinContext = useTwinContext?.() || null;

  const departmentViews = React.useMemo(
    () => views.filter((view) => view.departmentId === dept.id),
    [dept.id, views]
  );

  const records = [
    {
      id: "REC-1",
      title: "Global Expansion Strategy",
      status: "Active",
      owner: "Sarah J.",
      priority: "High",
      lastUpdated: "2h ago",
    },
    {
      id: "REC-2",
      title: "Q4 OKR Planning",
      status: "Review",
      owner: "Alex K.",
      priority: "Medium",
      lastUpdated: "5h ago",
    },
    {
      id: "REC-3",
      title: "Vendor Audit 2025",
      status: "Blocked",
      owner: "Mike T.",
      priority: "High",
      lastUpdated: "1d ago",
    },
    {
      id: "REC-4",
      title: "Compliance Framework",
      status: "Active",
      owner: "Sarah J.",
      priority: "Critical",
      lastUpdated: "2d ago",
    },
    {
      id: "REC-5",
      title: "Team Retreat Setup",
      status: "Draft",
      owner: "Unassigned",
      priority: "Low",
      lastUpdated: "3d ago",
    },
  ];

  const handleRowClick = (record: any) => {
    setSelectedRow(record.id);
    if (twinContext) {
      twinContext.setActiveEntity({
        id: record.id,
        type: "record",
        title: record.title,
        data: record,
      });
    }
  };

  const handleCreateRecord = () => {
    executeCommand({
      action: "create",
      entityType: "record",
      data: { title: "New Record", status: "Draft" },
    });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background">
      <div className="flex-shrink-0">
        <PageHeader
          title={viewLabel ?? dept.workbenchLabel}
          description={
            viewLabel
              ? `Unified Canvas & Database for ${dept.workbenchLabel}. Editable CRUD surface.`
              : `Unified Canvas & Database for ${dept.workbenchLabel}.`
          }
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => executeCommand({ action: "share" })}>
                <Icons.Share2 className="mr-2 h-4 w-4" /> Share
              </Button>
              <Button onClick={handleCreateRecord} disabled={isExecuting}>
                {isExecuting ? (
                  <Icons.Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Icons.Plus className="mr-2 h-4 w-4" />
                )}
                New Record
              </Button>
            </div>
          }
        />
      </div>

      <div className="flex-shrink-0 border-b px-6">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="bg-transparent h-12 w-full justify-start gap-6 border-b-0 rounded-none p-0">
            <TabsTrigger
              value="database"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3 shadow-none data-[state=active]:shadow-none"
            >
              <Icons.Database className="mr-2 h-4 w-4" /> Database
            </TabsTrigger>
            <TabsTrigger
              value="canvas"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3 shadow-none data-[state=active]:shadow-none"
            >
              <Icons.Layout className="mr-2 h-4 w-4" /> Canvas
            </TabsTrigger>
            <TabsTrigger
              value="pages"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2 py-3 shadow-none data-[state=active]:shadow-none"
            >
              <Icons.FileText className="mr-2 h-4 w-4" /> Pages DB
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex-1 overflow-auto bg-muted/10 p-6">
        {tab === "database" && (
          <div className="flex gap-6 h-full">
            <Card className="flex-1 flex flex-col shadow-sm border-muted">
              <CardHeader className="border-b py-3 px-4 flex flex-row justify-between items-center bg-card">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="h-8 text-muted-foreground">
                    <Icons.Filter className="mr-2 h-4 w-4" /> Filter
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 text-muted-foreground">
                    <Icons.ArrowUpDown className="mr-2 h-4 w-4" /> Sort
                  </Button>
                </div>
                <div className="relative">
                  <Icons.Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search records..."
                    className="h-8 w-[200px] pl-8 text-sm bg-muted rounded-md border-none outline-none focus:ring-1 focus:ring-primary transition"
                  />
                </div>
              </CardHeader>
              <div className="flex-1 overflow-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 sticky top-0 z-10 backdrop-blur-sm">
                    <tr className="border-b text-left">
                      <th className="px-4 py-3 font-medium text-muted-foreground w-12 text-center">
                        <input type="checkbox" className="rounded border-muted-foreground/30" />
                      </th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Title <Icons.ChevronDown className="inline-block w-3 h-3 ml-1" />
                      </th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Status <Icons.ChevronDown className="inline-block w-3 h-3 ml-1" />
                      </th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Priority <Icons.ChevronDown className="inline-block w-3 h-3 ml-1" />
                      </th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Owner <Icons.ChevronDown className="inline-block w-3 h-3 ml-1" />
                      </th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Updated <Icons.ChevronDown className="inline-block w-3 h-3 ml-1" />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr
                        key={r.id}
                        className={`border-b group transition-colors cursor-pointer ${selectedRow === r.id ? "bg-primary/5" : "hover:bg-muted/30"}`}
                        onClick={() => handleRowClick(r)}
                      >
                        <td className="px-4 py-3 text-center">
                          <input type="checkbox" className="rounded border-muted-foreground/30" />
                        </td>
                        <td className="px-4 py-3 font-medium">
                          <div className="flex items-center gap-2">
                            <Icons.File className="w-4 h-4 text-muted-foreground" />
                            {r.title}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="font-normal">
                            {r.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              r.priority === "Critical"
                                ? "bg-red-100 text-red-700"
                                : r.priority === "High"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {r.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                              {r.owner !== "Unassigned" ? r.owner.charAt(0) : "?"}
                            </div>
                            <span className="text-xs text-muted-foreground">{r.owner}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{r.lastUpdated}</td>
                      </tr>
                    ))}
                    <tr
                      className="hover:bg-muted/30 transition-colors cursor-pointer"
                      onClick={handleCreateRecord}
                    >
                      <td className="px-4 py-3 text-center">
                        <Icons.Plus className="w-4 h-4 text-muted-foreground mx-auto" />
                      </td>
                      <td colSpan={5} className="px-4 py-3 text-muted-foreground">
                        New Record...
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>

            {selectedRow && (
              <Card className="w-[400px] flex flex-col shadow-lg border-primary/20 bg-background animate-in slide-in-from-right-8 duration-200">
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Icons.FileText className="w-4 h-4" />
                    <span>{records.find((r) => r.id === selectedRow)?.id}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Icons.Maximize2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setSelectedRow(null)}
                    >
                      <Icons.X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto p-6 space-y-6">
                  <div>
                    <h2
                      className="text-2xl font-bold mb-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring empty:before:content-['Untitled'] empty:before:text-muted-foreground"
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => {
                        executeCommand({
                          action: "update",
                          entityId: selectedRow,
                          data: { title: e.currentTarget.textContent },
                        });
                      }}
                    >
                      {records.find((r) => r.id === selectedRow)?.title}
                    </h2>

                    <div className="grid grid-cols-3 gap-y-4 text-sm mb-8">
                      <div className="text-muted-foreground flex items-center gap-2">
                        <Icons.User className="w-4 h-4" /> Owner
                      </div>
                      <div className="col-span-2 flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                          {records.find((r) => r.id === selectedRow)?.owner.charAt(0)}
                        </div>
                        {records.find((r) => r.id === selectedRow)?.owner}
                      </div>

                      <div className="text-muted-foreground flex items-center gap-2">
                        <Icons.CircleDashed className="w-4 h-4" /> Status
                      </div>
                      <div
                        className="col-span-2 cursor-pointer"
                        onClick={() =>
                          executeCommand({ action: "update_status", entityId: selectedRow })
                        }
                      >
                        <Badge variant="secondary" className="hover:bg-primary/20">
                          {records.find((r) => r.id === selectedRow)?.status}
                        </Badge>
                      </div>

                      <div className="text-muted-foreground flex items-center gap-2">
                        <Icons.Calendar className="w-4 h-4" /> Date
                      </div>
                      <div className="col-span-2">Oct 24, 2025</div>
                    </div>
                  </div>

                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p
                      className="outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring empty:before:content-['Type_/_for_commands...'] empty:before:text-muted-foreground/50"
                      contentEditable
                      suppressContentEditableWarning
                    >
                      This is an editable document surface attached to the structured record. Here
                      you can write freeform notes, embed views, and collaborate.
                      <br />
                      <br />
                      The Twin dynamically reads this context and updates the related records in the
                      spine.
                    </p>
                  </div>
                </div>

                {/* Twin Active Operation Zone */}
                <div className="p-4 border-t bg-primary/5">
                  <div className="flex items-center gap-2 mb-3">
                    <Icons.BrainCog className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                      Twin Co-worker
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      className="w-full justify-start text-xs h-8 bg-background border-primary/20 hover:border-primary/50"
                      onClick={() =>
                        executeCommand({ action: "draft_update", entityId: selectedRow })
                      }
                    >
                      <Icons.Sparkles className="mr-2 h-3 w-3 text-primary" />
                      Draft status update to stakeholders
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-xs h-8 bg-background border-primary/20 hover:border-primary/50"
                      onClick={() => executeCommand({ action: "flag_risk", entityId: selectedRow })}
                    >
                      <Icons.AlertTriangle className="mr-2 h-3 w-3 text-amber-500" />
                      Flag potential timeline risk
                    </Button>
                    <div className="relative mt-2">
                      <input
                        type="text"
                        placeholder="Assign your Twin..."
                        className="w-full pl-3 pr-8 py-2 bg-background border rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            executeCommand({
                              action: "twin_instruct",
                              entityId: selectedRow,
                              data: { instruction: e.currentTarget.value },
                            });
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                      <Icons.Send className="absolute right-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}

        {tab === "canvas" && (
          <div className="h-full flex items-center justify-center border-2 border-dashed rounded-xl bg-card">
            <div className="text-center max-w-md">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                <Icons.LayoutDashboard className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">Editable UI Canvas</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Drag and drop components to build custom tools connected to your Spine data. Similar
                to UI Bakery or Retool.
              </p>
              <Button
                onClick={() => executeCommand({ action: "create_canvas" })}
                disabled={isExecuting}
              >
                {isExecuting ? (
                  <Icons.Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Icons.Plus className="mr-2 h-4 w-4" />
                )}
                Create Canvas App
              </Button>
            </div>
          </div>
        )}

        {tab === "pages" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                className="hover:border-primary/50 transition-colors cursor-pointer group"
                onClick={() =>
                  handleRowClick({ id: `PAGE-${i}`, title: `Project Specification ${i}` })
                }
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Icons.FileText className="w-5 h-5 text-blue-500" />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Icons.MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                  <h3 className="font-semibold mb-1">Project Specification {i}</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Last edited 2 hours ago by Sarah J.
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[10px]">
                      Documentation
                    </Badge>
                    <Badge variant="secondary" className="text-[10px]">
                      Active
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const WORK_VIEWS = Object.fromEntries(
  DEPARTMENT_WORKBENCHES.map((workbench) => [
    workbench.viewId,
    () => <ProjectedWorkbench departmentId={workbench.departmentId} viewLabel={workbench.label} />,
  ])
) as Record<string, () => React.JSX.Element>;
