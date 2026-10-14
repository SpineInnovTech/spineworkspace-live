"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Bot,
  CalendarDays,
  Filter,
  Kanban,
  LayoutDashboard,
  Network,
  Plus,
  Search,
  Sparkles,
  Table2,
  Workflow,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { ProjectionManifest, ViewManifest } from "@/lib/projection-registry/types";
import { getProjectionShellProfile } from "@/lib/projection-registry/projection-shell-profile";

interface Props {
  manifest: ProjectionManifest;
  view: ViewManifest;
  departmentColor?: string;
}
type Row = { name: string; stage: string; owner: string; status: string; score: number };
const owners = ["Nirmal", "Aarav", "Maya", "Vivin"];

function rowsFor(_manifest: ProjectionManifest): Row[] {
  // Rule R11: Zero fabrication of operational records when no actual projection records exist
  return [];
}

function KindIcon({ kind }: { kind: ViewManifest["kind"] }) {
  if (kind === "dashboard") return <LayoutDashboard className="h-4 w-4" />;
  if (kind === "board") return <Kanban className="h-4 w-4" />;
  if (kind === "calendar") return <CalendarDays className="h-4 w-4" />;
  if (kind === "canvas") return <Network className="h-4 w-4" />;
  if (kind === "feed") return <Activity className="h-4 w-4" />;
  return <Table2 className="h-4 w-4" />;
}

function Kpis({ manifest }: { manifest: ProjectionManifest }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {getProjectionShellProfile(manifest.id).kpis.map((k) => (
        <Card key={k.label} className="shadow-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <div className="mt-2 flex items-end justify-between">
              <strong className="text-2xl">{k.value}</strong>
              <Badge variant="secondary">{k.delta}</Badge>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TableSurface({ rows, manifest }: { rows: Row[]; manifest: ProjectionManifest }) {
  const p = getProjectionShellProfile(manifest.id);
  return (
    <Card className="overflow-hidden shadow-none">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/30 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 capitalize">{p.primaryObject}</th>
              <th className="px-4 py-3">Stage</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-muted-foreground">
                  No active projection records found for this domain. Connect data sources or assign tasks to begin.
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={`${r.name}-${i}`}>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.stage}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.owner}</td>
                  <td className="px-4 py-3">
                    <Badge variant={r.status === "Attention" ? "destructive" : "secondary"}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{r.score}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function BoardSurface({ rows, manifest }: { rows: Row[]; manifest: ProjectionManifest }) {
  const p = getProjectionShellProfile(manifest.id);
  return (
    <div className="grid gap-3 xl:grid-cols-4">
      {p.stages.slice(0, 4).map((stage) => (
        <Card key={stage} className="shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">{stage}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {rows.filter((r) => r.stage === stage).length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                No items in {stage}
              </div>
            ) : (
              rows
                .filter((r) => r.stage === stage)
                .map((r, i) => (
                  <div key={`${r.name}-${i}`} className="rounded-lg border p-3">
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {r.owner} · score {r.score}
                    </p>
                  </div>
                ))
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function DashboardSurface({ rows, manifest }: { rows: Row[]; manifest: ProjectionManifest }) {
  const p = getProjectionShellProfile(manifest.id);
  return (
    <div className="grid gap-4 xl:grid-cols-[1.6fr_.8fr]">
      <div className="space-y-4">
        <Kpis manifest={manifest} />
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Priority work</CardTitle>
            <CardDescription>Highest-impact items in this projection</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 md:grid-cols-2">
            {rows.slice(0, 6).map((r, i) => (
              <div key={`${r.name}-${i}`} className="rounded-lg border p-3">
                <p className="text-sm font-medium">{r.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.stage} · {r.owner}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Signals</CardTitle>
          <CardDescription>Spine + Twin attention layer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {p.signals.map((s) => (
            <div key={s.title} className="rounded-lg border p-3">
              <p className="text-sm font-medium">{s.title}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{s.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function CalendarSurface({ rows }: { rows: Row[] }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  return (
    <div className="grid gap-3 lg:grid-cols-5">
      {days.map((d, di) => (
        <Card key={d} className="min-h-56 shadow-none">
          <CardHeader>
            <CardTitle className="text-sm">{d}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {rows
              .filter((_, i) => i % 5 === di)
              .map((r, i) => (
                <div key={`${r.name}-${i}`} className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">{9 + i * 2}:00</p>
                  <p className="mt-1 text-sm font-medium">{r.name}</p>
                </div>
              ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function CanvasSurface({ manifest }: { manifest: ProjectionManifest }) {
  const p = getProjectionShellProfile(manifest.id);
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {p.canvasPrompts.map((x, i) => (
        <Card key={x} className="min-h-48 shadow-none">
          <CardHeader>
            <CardTitle className="text-sm">{x}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted-foreground">
              Linked Spine context, evidence, decisions and Twin output.
            </p>
            <div className="mt-5 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
              Canvas block {i + 1}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FeedSurface({ rows, manifest }: { rows: Row[]; manifest: ProjectionManifest }) {
  return (
    <Card className="shadow-none">
      <CardContent className="divide-y p-0">
        {rows.map((r, i) => (
          <div key={`${r.name}-${i}`} className="flex gap-3 p-4">
            <Activity className="mt-1 h-4 w-4" />
            <div>
              <p className="text-sm font-medium">{r.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {manifest.name} context changed and the linked Spine record was refreshed.
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function RuntimeRail({ manifest }: { manifest: ProjectionManifest }) {
  const groups = [
    { name: "Skills", icon: Zap, items: manifest.skills },
    { name: "Agents", icon: Bot, items: manifest.agents },
    { name: "Workflows", icon: Workflow, items: manifest.workflows },
  ];
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {groups.map((g) => (
        <Card key={g.name} className="shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <g.icon className="h-4 w-4" />
              {g.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {g.items.slice(0, 4).map((item) => (
              <div key={item.id} className="rounded-md border p-2.5">
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ProjectionViewShell({ manifest, view, departmentColor }: Props) {
  const [query, setQuery] = useState("");
  const p = getProjectionShellProfile(manifest.id);
  const rows = useMemo(
    () =>
      rowsFor(manifest).filter(
        (r) =>
          !query || `${r.name} ${r.stage} ${r.owner}`.toLowerCase().includes(query.toLowerCase())
      ),
    [manifest, query]
  );
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{manifest.name}</span>
            <Badge variant="outline" className="gap-1 capitalize">
              <KindIcon kind={view.kind} />
              {view.kind}
            </Badge>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: departmentColor ?? manifest.color }}
            />
            <h1 className="text-3xl font-semibold tracking-tight">{view.label}</h1>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{view.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Sparkles className="h-4 w-4" />
            Ask your Twin
          </Button>
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            New {p.primaryObject}
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border p-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${p.primaryObjects}...`}
            className="pl-9"
          />
        </div>
        <Button variant="ghost" size="sm" className="gap-2">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </div>
      {view.kind === "dashboard" && <DashboardSurface rows={rows} manifest={manifest} />}{" "}
      {view.kind === "table" && (
        <>
          <Kpis manifest={manifest} />
          <TableSurface rows={rows} manifest={manifest} />
        </>
      )}{" "}
      {view.kind === "board" && (
        <>
          <Kpis manifest={manifest} />
          <BoardSurface rows={rows} manifest={manifest} />
        </>
      )}{" "}
      {view.kind === "calendar" && <CalendarSurface rows={rows} />}{" "}
      {view.kind === "canvas" && <CanvasSurface manifest={manifest} />}{" "}
      {view.kind === "feed" && <FeedSurface rows={rows} manifest={manifest} />}
      <RuntimeRail manifest={manifest} />
      <div className="rounded-xl border bg-muted/20 p-4 text-xs text-muted-foreground">
        Projection-aware shell. Production records resolve through Gateway → Projection Engine →
        Spine; donor UI state here is intentionally self-contained until each view is wired to
        canonical entities.
      </div>
    </div>
  );
}
