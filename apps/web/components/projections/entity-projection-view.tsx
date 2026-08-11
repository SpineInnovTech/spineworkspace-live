"use client";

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
// Each specialized workbench is a full-featured operational surface that
// replaces the generic projection surfaces for that entity type.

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

// ─── Generic surface records ─────────────────────────────────────────────────

const RECORDS: ProjectionRecord[] = [
  {
    id: "IW-104",
    title: "Resolve enterprise onboarding blocker",
    type: "work_item",
    status: "Blocked",
    owner: "Maya Chen",
    updated: "12m ago",
    stage: "Triage",
    metric: "6",
  },
  {
    id: "IW-108",
    title: "Approve Q3 customer expansion plan",
    type: "decision",
    status: "Review",
    owner: "Nirmal Prince",
    updated: "34m ago",
    stage: "Decision",
    metric: "82%",
  },
  {
    id: "IW-113",
    title: "Launch capability activation playbook",
    type: "initiative",
    status: "Active",
    owner: "Arun Rivera",
    updated: "1h ago",
    stage: "Execution",
    metric: "14",
  },
  {
    id: "IW-117",
    title: "Map renewal risks to account plans",
    type: "risk",
    status: "Planned",
    owner: "Jordan Lee",
    updated: "2h ago",
    stage: "Planning",
    metric: "$420k",
  },
  {
    id: "IW-121",
    title: "Publish operational source-of-truth policy",
    type: "document",
    status: "Done",
    owner: "Sofia Patel",
    updated: "Yesterday",
    stage: "Complete",
    metric: "98%",
  },
  {
    id: "IW-126",
    title: "Review pipeline confidence signals",
    type: "signal",
    status: "Active",
    owner: "Maya Chen",
    updated: "Yesterday",
    stage: "Analysis",
    metric: "73%",
  },
  {
    id: "IW-131",
    title: "Align team capacity with commitments",
    type: "initiative",
    status: "Review",
    owner: "Nirmal Prince",
    updated: "Mon",
    stage: "Decision",
    metric: "9",
  },
];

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

  const selectRecord = (record: ProjectionRecord) => setSelected(toSelected(record));

  // Derive slug from href: "/projections/inbox" → "inbox"
  const slug = destination.href.split("/").pop() ?? "";
  const SpecializedWorkbench = SPECIALIZED_VIEWS[slug];

  // If a specialized workbench exists for this slug, render it directly.
  // It owns its own layout, Twin pane, and all CRUD actions.
  if (SpecializedWorkbench) {
    return <SpecializedWorkbench destination={destination} />;
  }

  // Generic fallback: projection surfaces with standard shell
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
      {projection === "table" && (
        <TableSurface records={RECORDS} selected={selected} onSelect={selectRecord} />
      )}
      {projection === "board" && (
        <BoardSurface records={RECORDS} selected={selected} onSelect={selectRecord} />
      )}
      {projection === "calendar" && (
        <CalendarSurface records={RECORDS} selected={selected} onSelect={selectRecord} />
      )}
      {projection === "dashboard" && (
        <DashboardSurface records={RECORDS} selected={selected} onSelect={selectRecord} />
      )}
      {projection === "feed" && (
        <FeedSurface records={RECORDS} selected={selected} onSelect={selectRecord} />
      )}
      {projection === "canvas" && (
        <CanvasSurface
          pageTitle={destination.label === "Knowledge Base" ? "Company Wiki" : destination.label}
          breadcrumbs={["Company", destination.label]}
          intro="Welcome to the company workspace. This canvas brings together the pages, teams, goals, policies, and live operational records you need—without asking you to search for context."
          subpages={CANVAS_PAGES}
          selected={selected}
          onSelect={setSelected}
        />
      )}
    </ProjectionShell>
  );
}
