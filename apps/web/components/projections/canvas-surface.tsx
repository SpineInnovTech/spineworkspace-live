"use client";

// Canvas Surface — renders JSONB-rich spatial projections for a work item.
// Shows connected apps, health metrics, signals, events, relationships, and entity timeline.
// From tools we extract context and business context — canvas visualizes that context spatially.

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Database,
  FileText,
  Info,
  Target,
  Users,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  Clock,
  BarChart2,
  Bot,
  TableProperties,
  LayoutGrid,
} from "lucide-react";
import type { SelectedEntity } from "@/components/projections/projection-shell";

// Brand logos from theSVG.org — review trademark policies before commercial use
function AppLogo({ slug, name }: { slug: string; name: string }) {
  return (
    <div className="flex items-center gap-1.5" title={name}>
      <img
        src={`https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/${slug}/default.svg`}
        alt={name}
        width={14}
        height={14}
        className="h-3.5 w-3.5 object-contain opacity-60 grayscale"
        loading="lazy"
      />
    </div>
  );
}

export interface CanvasPage {
  id: string;
  title: string;
  icon?: "book" | "target" | "users" | "file" | "calendar";
}

interface CanvasSurfaceProps {
  pageTitle: string;
  breadcrumbs: string[];
  intro: string;
  subpages: CanvasPage[];
  onSelect: (entity: SelectedEntity) => void;
  selected?: SelectedEntity | null;
}

const PAGE_ICON = {
  book: BookOpen,
  target: Target,
  users: Users,
  file: FileText,
  calendar: Calendar,
};

// ── Block components — matches the JSONB canvas block vocabulary ──────────────

function CalloutBlock({
  variant = "info",
  children,
}: {
  variant?: "info" | "alert" | "tip" | "critical";
  children: React.ReactNode;
}) {
  const styles = {
    info: { icon: Info, border: "border-blue-500/20", bg: "bg-blue-500/5", text: "text-blue-500" },
    alert: {
      icon: AlertCircle,
      border: "border-amber-500/20",
      bg: "bg-amber-500/5",
      text: "text-amber-500",
    },
    tip: {
      icon: CheckCircle2,
      border: "border-green-500/20",
      bg: "bg-green-500/5",
      text: "text-green-500",
    },
    critical: {
      icon: AlertCircle,
      border: "border-red-500/20",
      bg: "bg-red-500/5",
      text: "text-red-500",
    },
  };
  const s = styles[variant];
  const Icon = s.icon;
  return (
    <div className={cn("flex items-start gap-2.5 rounded-lg border p-3", s.border, s.bg)}>
      <Icon className={cn("w-4 h-4 flex-shrink-0 mt-0.5", s.text)} />
      <p className="text-sm text-foreground/85">{children}</p>
    </div>
  );
}

function KpiStrip({
  tiles,
}: {
  tiles: { label: string; value: string; sub?: string; trend?: "up" | "down" | "neutral" }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t) => (
        <Card key={t.label}>
          <CardContent className="p-4">
            <p className="text-[11px] text-muted-foreground mb-1">{t.label}</p>
            <p className="text-xl font-bold text-foreground">{t.value}</p>
            {t.sub && (
              <p
                className={cn(
                  "text-[11px] mt-0.5",
                  t.trend === "up"
                    ? "text-green-500 dark:text-green-400"
                    : t.trend === "down"
                      ? "text-red-500"
                      : "text-muted-foreground"
                )}
              >
                {t.sub}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function BarChartBlock({
  title,
  data,
}: {
  title: string;
  data: { label: string; value: number; max: number }[];
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-sm font-semibold text-foreground mb-4">{title}</p>
        <div className="space-y-3">
          {data.map((bar) => (
            <div key={bar.label} className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground w-24 flex-shrink-0 text-right truncate">
                {bar.label}
              </span>
              <div className="flex-1 bg-muted/40 rounded-full h-3.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700"
                  style={{ width: `${(bar.value / bar.max) * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-foreground w-8 text-right">
                {bar.value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function CardGrid({
  items,
  onSelect,
  selected,
}: {
  items: {
    id: string;
    title: string;
    subtitle: string;
    tag: string;
    tagColor: string;
    meta: string;
  }[];
  onSelect: (entity: SelectedEntity) => void;
  selected?: SelectedEntity | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect({ id: item.id, title: item.title, type: "record" })}
          className={cn(
            "flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/40",
            selected?.id === item.id && "border-primary/60 bg-accent/40"
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{item.subtitle}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <span
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-medium border",
                item.tagColor
              )}
            >
              {item.tag}
            </span>
            <span className="text-[10px] text-muted-foreground">{item.meta}</span>
          </div>
        </button>
      ))}
    </div>
  );
}

function TwinPanelBlock({ entityTitle }: { entityTitle: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/20 overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/30">
        <Bot className="w-3.5 h-3.5 text-primary" />
        <span className="text-xs font-medium text-foreground">Twin · {entityTitle}</span>
        <span className="ml-auto text-[10px] text-muted-foreground">
          proposal_only · agent memory
        </span>
      </div>
      <div className="p-3 space-y-2.5">
        <div className="flex gap-2 justify-start">
          <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Bot className="w-3 h-3 text-primary" />
          </div>
          <div className="text-xs bg-muted/60 border border-border/60 rounded-lg px-3 py-2 leading-relaxed max-w-[80%]">
            Based on the current context for <span className="font-medium">{entityTitle}</span>, I
            can see 3 open tasks, 1 pending approval, and 2 recent signals. What would you like to
            investigate?
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <div className="text-xs bg-primary text-primary-foreground rounded-lg px-3 py-2 leading-relaxed max-w-[80%]">
            Summarize the risks and prepare a brief.
          </div>
        </div>
        <div className="flex gap-2 justify-start">
          <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Bot className="w-3 h-3 text-primary" />
          </div>
          <div className="text-xs bg-muted/60 border border-border/60 rounded-lg px-3 py-2 leading-relaxed max-w-[80%]">
            Brief ready. Queued in proposals for your approval before it leaves the workspace.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main canvas ───────────────────────────────────────────────────────────────

const SOURCE_APPS = [
  { slug: "salesforce", name: "Salesforce" },
  { slug: "slack", name: "Slack" },
  { slug: "github", name: "GitHub" },
  { slug: "notion", name: "Notion" },
];

export function CanvasSurface({
  pageTitle,
  breadcrumbs,
  intro,
  subpages,
  onSelect,
  selected,
}: CanvasSurfaceProps) {
  return (
    <div className="mx-auto max-w-3xl">
      {/* Source apps strip */}
      <div className="flex items-center gap-1.5 mb-3">
        <span className="text-[10px] text-muted-foreground mr-1">Sources</span>
        {SOURCE_APPS.map((a) => (
          <AppLogo key={a.slug} {...a} />
        ))}
        <span className="text-[10px] text-muted-foreground">+8</span>
      </div>

      {/* Document header */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {breadcrumbs.map((b, i) => (
          <span key={b} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3 w-3" />}
            {b}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <BookOpen className="h-5 w-5" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-balance">{pageTitle}</h1>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{intro}</p>

      {/* Callout block */}
      <div className="mt-5">
        <CalloutBlock variant="info">
          Every block on this page is a live projection of the Spine. Editing here writes back to
          the underlying tables, so the canvas never drifts from the source of truth.
        </CalloutBlock>
      </div>

      {/* KPI strip */}
      <SectionHeading icon={<TrendingUp className="h-4 w-4" />}>KPI Strip</SectionHeading>
      <KpiStrip
        tiles={[
          { label: "ARR", value: "$4.2M", sub: "+18% YoY", trend: "up" },
          { label: "NRR", value: "118%", sub: "+3pts QoQ", trend: "up" },
          { label: "Active accounts", value: "142", sub: "stable", trend: "neutral" },
          { label: "Open decisions", value: "6", sub: "2 overdue", trend: "down" },
        ]}
      />

      {/* Bar chart block */}
      <SectionHeading icon={<BarChart2 className="h-4 w-4" />}>
        Chart · Pipeline by Stage
      </SectionHeading>
      <BarChartBlock
        title="Deals by stage"
        data={[
          { label: "Prospect", value: 17, max: 20 },
          { label: "Discovery", value: 12, max: 20 },
          { label: "Proposal", value: 9, max: 20 },
          { label: "Negotiation", value: 6, max: 20 },
          { label: "Closed Won", value: 4, max: 20 },
        ]}
      />

      {/* Card grid block */}
      <SectionHeading icon={<LayoutGrid className="h-4 w-4" />}>
        Card Grid · Active Accounts
      </SectionHeading>
      <CardGrid
        onSelect={onSelect}
        selected={selected}
        items={[
          {
            id: "acct-001",
            title: "Acme Corp",
            subtitle: "Enterprise · Renewal risk",
            tag: "High",
            tagColor: "bg-red-500/10 text-red-500 border-red-500/20",
            meta: "Aug 15",
          },
          {
            id: "acct-002",
            title: "Globex",
            subtitle: "Growth · Expansion stage",
            tag: "Active",
            tagColor: "bg-primary/10 text-primary border-primary/20",
            meta: "Aug 28",
          },
          {
            id: "acct-003",
            title: "Initech",
            subtitle: "Mid-market · Blocked",
            tag: "Blocked",
            tagColor: "bg-amber-500/10 text-amber-600 border-amber-500/20",
            meta: "Sep 10",
          },
          {
            id: "acct-004",
            title: "Umbrella",
            subtitle: "Enterprise · Won",
            tag: "Done",
            tagColor: "bg-green-500/10 text-green-600 border-green-500/20",
            meta: "Jul 31",
          },
        ]}
      />

      {/* Embedded table projection */}
      <SectionHeading icon={<Database className="h-4 w-4" />}>Table · Teams</SectionHeading>
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2">Team</th>
              <th className="px-4 py-2">Lead</th>
              <th className="px-4 py-2">Members</th>
            </tr>
          </thead>
          <tbody>
            {[
              { team: "Platform", lead: "A. Rivera", members: "8" },
              { team: "Customer Success", lead: "J. Chen", members: "6" },
              { team: "Growth", lead: "M. Osei", members: "5" },
            ].map((row) => (
              <tr
                key={row.team}
                onClick={() =>
                  onSelect({ id: `team-${row.team}`, title: `${row.team} team`, type: "team" })
                }
                className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/40"
              >
                <td className="px-4 py-2.5 font-medium">{row.team}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{row.lead}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{row.members}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Twin panel block */}
      <SectionHeading icon={<Bot className="h-4 w-4" />}>Twin Panel</SectionHeading>
      <TwinPanelBlock entityTitle={pageTitle} />

      {/* Linked subpages */}
      <SectionHeading icon={<FileText className="h-4 w-4" />}>Pages</SectionHeading>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {subpages.map((page) => {
          const Icon = page.icon ? PAGE_ICON[page.icon] : FileText;
          const isSel = selected?.id === page.id;
          return (
            <button
              key={page.id}
              onClick={() => onSelect({ id: page.id, title: page.title, type: "page" })}
              className={cn(
                "flex items-center gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/40",
                isSel && "border-primary/60 bg-accent/40"
              )}
            >
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-muted text-base">
                <Icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <span className="text-sm font-medium">{page.title}</span>
              <ChevronRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
            </button>
          );
        })}
      </div>

      {/* Policies block */}
      <SectionHeading icon={<BookOpen className="h-4 w-4" />}>
        Policies &amp; playbooks
      </SectionHeading>
      <div className="flex flex-col gap-2">
        {["Onboarding checklist", "Tooling & access", "FAQs", "Company dictionary"].map((doc) => (
          <button
            key={doc}
            onClick={() => onSelect({ id: `doc-${doc}`, title: doc, type: "document" })}
            className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted/40"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              {doc}
            </span>
            <Badge variant="outline" className="text-[10px]">
              Doc
            </Badge>
          </button>
        ))}
      </div>

      <Separator className="my-8" />
      <p className="pb-6 text-center text-xs text-muted-foreground">
        Projected from Spine · Company Knowledge · edits sync to source tables
      </p>
    </div>
  );
}

function SectionHeading({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-3 mt-8 flex items-center gap-2 text-sm font-semibold text-foreground">
      <span className="text-muted-foreground">{icon}</span>
      {children}
    </div>
  );
}
