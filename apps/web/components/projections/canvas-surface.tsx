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
  CheckCircle2,
  Bot,
  TableProperties,
  LayoutGrid,
} from "lucide-react";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";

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
  /** Authorized projection records — never substitute demo customers when empty. */
  records?: ProjectionRecord[];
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
      <div className="p-4 text-xs text-muted-foreground text-center">
        Twin context for this canvas loads from the intelligence runtime when bound.
      </div>
    </div>
  );
}

function tagColorForStatus(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("block") || s.includes("risk")) {
    return "bg-red-500/10 text-red-500 border-red-500/20";
  }
  if (s.includes("done") || s.includes("active")) {
    return "bg-green-500/10 text-green-600 border-green-500/20";
  }
  return "bg-primary/10 text-primary border-primary/20";
}

function recordsToCardItems(records: ProjectionRecord[]) {
  return records.map((r) => ({
    id: r.id,
    title: r.title,
    subtitle: `${r.type} · ${r.stage}`,
    tag: r.status,
    tagColor: tagColorForStatus(r.status),
    meta: r.updated,
  }));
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
  records = [],
}: CanvasSurfaceProps) {
  const cardItems = recordsToCardItems(records);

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

      <SectionHeading icon={<LayoutGrid className="h-4 w-4" />}>
        Records · {pageTitle}
      </SectionHeading>
      {cardItems.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No entities in this canvas projection yet. Records appear when Spine returns authorized
          data for this view.
        </Card>
      ) : (
        <>
          <CardGrid onSelect={onSelect} selected={selected} items={cardItems} />
          <SectionHeading icon={<Database className="h-4 w-4" />}>Table · Records</SectionHeading>
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-2">Record</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Stage</th>
                  <th className="px-4 py-2">Owner</th>
                </tr>
              </thead>
              <tbody>
                {records.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onSelect({ id: row.id, title: row.title, type: row.type })}
                    className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/40"
                  >
                    <td className="px-4 py-2.5 font-medium">{row.title}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.status}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.stage}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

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
