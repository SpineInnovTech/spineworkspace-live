"use client";

// Entity Projection View — resolves ProjectionKind → surface (table, board, calendar, dashboard, canvas, feed).
// Takes authorized payload from ActiveContextBundle → renders the role-specific projection.
// Also lazy-loads specialized workbenches (Inbox, Email, Chat) for Common sidebar sections.
// Part of the Work section: role-specific views rendered from spine projections.

import { useState } from "react";
import dynamic from "next/dynamic";
import type { ProjectionDestination, ProjectionKind } from "@/lib/projections";
import { ProjectionShell, type SelectedEntity } from "@/components/projections/projection-shell";
import {
  BoardSurface,
  CalendarSurface,
  DashboardSurface,
  FeedSurface,
  TableSurface,
  toSelected,
  type ProjectionRecord,
} from "@/components/projections/projection-surfaces";
import { CanvasSurface } from "@/components/projections/canvas-surface";
import { AccountAttentionPanel } from "@/components/projections/account-attention-panel";
import { useLiveProjection } from "@/hooks/use-live-projection";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Specialized workbenches (lazy-loaded) ──────────────────────────────────

const InboxWorkbench = dynamic(
  () =>
    import("@/components/workbenches/inbox-workbench").then((m) => ({ default: m.InboxWorkbench })),
  { ssr: false }
);
const EmailWorkbench = dynamic(
  () =>
    import("@/components/workbenches/email-workbench").then((m) => ({ default: m.EmailWorkbench })),
  { ssr: false }
);
const ApprovalsWorkbench = dynamic(
  () =>
    import("@/components/workbenches/approvals-workbench").then((m) => ({
      default: m.ApprovalsWorkbench,
    })),
  { ssr: false }
);
const CalendarWorkbench = dynamic(
  () =>
    import("@/components/workbenches/calendar-workbench").then((m) => ({
      default: m.CalendarWorkbench,
    })),
  { ssr: false }
);
const MeetingsWorkbench = dynamic(
  () =>
    import("@/components/workbenches/meetings-workbench").then((m) => ({
      default: m.MeetingsWorkbench,
    })),
  { ssr: false }
);
const ChatWorkbench = dynamic(
  () =>
    import("@/components/workbenches/chat-workbench").then((m) => ({ default: m.ChatWorkbench })),
  { ssr: false }
);
const CallsWorkbench = dynamic(
  () =>
    import("@/components/workbenches/calls-workbench").then((m) => ({ default: m.CallsWorkbench })),
  { ssr: false }
);
const QueueWorkbench = dynamic(
  () =>
    import("@/components/workbenches/queue-workbench").then((m) => ({ default: m.QueueWorkbench })),
  { ssr: false }
);
const NotificationsWorkbench = dynamic(
  () =>
    import("@/components/workbenches/notifications-workbench").then((m) => ({
      default: m.NotificationsWorkbench,
    })),
  { ssr: false }
);
const TasksWorkbench = dynamic(
  () =>
    import("@/components/workbenches/tasks-workbench").then((m) => ({ default: m.TasksWorkbench })),
  { ssr: false }
);

// ─── Registry: slug → specialized workbench component ──────────────────────

type WorkbenchComponent = React.ComponentType<{ destination: ProjectionDestination }>;

const SPECIALIZED_VIEWS: Record<string, WorkbenchComponent> = {
  inbox: InboxWorkbench,
  email: EmailWorkbench,
  approvals: ApprovalsWorkbench,
  calendar: CalendarWorkbench,
  meetings: MeetingsWorkbench,
  chat: ChatWorkbench,
  calls: CallsWorkbench,
  "my-queue": QueueWorkbench,
  notifications: NotificationsWorkbench,
  tasks: TasksWorkbench,
};

const CANVAS_PAGES = [
  { id: "goals", title: "Company Goals & KPIs", icon: "target" as const },
  { id: "teams", title: "Teams & People", icon: "users" as const },
  { id: "onboarding", title: "Onboarding", icon: "book" as const },
  { id: "tools", title: "Tools & Systems", icon: "file" as const },
  { id: "faq", title: "FAQs", icon: "book" as const },
  { id: "dictionary", title: "Company Dictionary", icon: "book" as const },
];

const PROJECTABLE: ProjectionKind[] = ["table", "board", "calendar", "dashboard", "canvas", "feed"];

// ─── Component ───────────────────────────────────────────────────────────────

export function EntityProjectionView({ destination }: { destination: ProjectionDestination }) {
  const [projection, setProjection] = useState<ProjectionKind>(destination.projection);
  const [selected, setSelected] = useState<SelectedEntity | null>(null);

  // Derive slug from href: "/workspace/work/inbox" → "inbox"
  const slug = destination.href.split("/").pop() ?? destination.entity ?? "overview";
  const SpecializedWorkbench = SPECIALIZED_VIEWS[slug];

  // Fetch live projection records directly from the Gateway / Spine mesh
  const { records, isLoading, error, refresh } = useLiveProjection(slug);

  const selectRecord = (record: ProjectionRecord) => setSelected(toSelected(record));

  // If a specialized workbench exists for this slug, render it directly.
  if (SpecializedWorkbench) {
    return <SpecializedWorkbench destination={destination} />;
  }

  return (
    <ProjectionShell
      breadcrumb={["Workspace", destination.entity.replaceAll("_", " "), destination.label]}
      title={destination.label}
      description={
        destination.description ??
        `A role-aware ${destination.projection} projection of canonical ${destination.entity.replaceAll("_", " ")} records.`
      }
      entity={destination.entity}
      projection={destination.projection}
      projectionSwitcher={PROJECTABLE}
      activeProjection={projection}
      onProjectionChange={setProjection}
      selected={selected}
    >
      {error && (
        <div className="mx-6 my-4 p-4 rounded-lg border border-destructive/20 bg-destructive/5 text-destructive flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">Spine Projection Disconnected</p>
              <p className="text-xs text-muted-foreground">{error.message}</p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => refresh()} className="gap-2">
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </Button>
        </div>
      )}

      {isLoading && records.length === 0 ? (
        <div className="p-8 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <RefreshCw className="w-6 h-6 animate-spin text-primary" />
          <p className="text-sm">Connecting to live Spine projection stream...</p>
        </div>
      ) : (
        <>
          {/* KPI → Signal → Work chain for a selected Account — evidence,
              coverage, lifecycle, linked Work, verification. Never a bare
              score. */}
          {selected && /account/i.test(`${selected.type} ${destination.entity}`) && (
            <AccountAttentionPanel accountId={selected.id} />
          )}
          {projection === "table" && (
            <TableSurface records={records} selected={selected} onSelect={selectRecord} />
          )}
          {projection === "board" && (
            <BoardSurface records={records} selected={selected} onSelect={selectRecord} />
          )}
          {projection === "calendar" && (
            <CalendarSurface records={records} selected={selected} onSelect={selectRecord} />
          )}
          {projection === "dashboard" && (
            <DashboardSurface records={records} selected={selected} onSelect={selectRecord} />
          )}
          {projection === "feed" && (
            <FeedSurface records={records} selected={selected} onSelect={selectRecord} />
          )}
          {projection === "canvas" && (
            <CanvasSurface
              pageTitle={
                destination.label === "Knowledge Base" ? "Company Wiki" : destination.label
              }
              breadcrumbs={["Company", destination.label]}
              intro="Welcome to the company workspace. This canvas brings together the pages, teams, goals, policies, and live operational records you need—without asking you to search for context."
              subpages={CANVAS_PAGES}
              selected={selected}
              onSelect={setSelected}
              records={records}
            />
          )}
        </>
      )}
    </ProjectionShell>
  );
}
