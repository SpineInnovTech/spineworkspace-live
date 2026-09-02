"use client";

import { useState } from "react";

import { ApprovalsView as RealApprovalsView } from "./approvals";

import { Archive, Check, Clock, FileText, Layers, Star, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CardGrid,
  DataTable,
  EntityCard,
  FeedList,
  PageHeader,
  StatusBadge,
} from "@/components/iw/primitives";
import { cn } from "@/lib/utils";

/* ------------------------------ Inbox ------------------------------ */

const inboxItems = [
  {
    id: 1,
    from: "Twin",
    subject: "Renewal risk detected for Acme Corp",
    preview: "Health score dropped 18 points in 14 days. Draft mitigation plan ready for review.",
    time: "8m",
    tag: "AI Insight",
    unread: true,
  },
  {
    id: 2,
    from: "Priya Sharma",
    subject: "Approval needed: Q3 pipeline export",
    preview: "Requesting INTEGRATION_USE authority for the Snowflake export capability.",
    time: "32m",
    tag: "Approval",
    unread: true,
  },
  {
    id: 3,
    from: "Governance",
    subject: "Memory promotion pending review",
    preview: "3 candidate memories from the Customer Zero workspace await promotion to Org Memory.",
    time: "1h",
    tag: "Governance",
    unread: true,
  },
  {
    id: 4,
    from: "Dev Patel",
    subject: "Salesforce connector activated",
    preview: "First data flow completed. 2,340 entities resolved into the Spine.",
    time: "2h",
    tag: "Platform",
    unread: false,
  },
  {
    id: 5,
    from: "Pipeline",
    subject: "Weekly docs maintenance completed",
    preview: "Canonical register updated. 2 stale documents flagged, 1 duplicate consolidated.",
    time: "5h",
    tag: "Automation",
    unread: false,
  },
];

function InboxView() {
  const [selected, setSelected] = useState(inboxItems[0]);
  return (
    <>
      <PageHeader
        title="Inbox"
        description="Unified triage across AI insights, approvals, and platform events."
        actions={
          <Button variant="outline">
            <Archive data-icon="inline-start" aria-hidden="true" />
            Archive all read
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="flex flex-col rounded-lg border bg-card lg:col-span-2">
          {inboxItems.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className={cn(
                "flex flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-accent",
                i > 0 && "border-t border-border",
                selected.id === item.id && "bg-accent"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-sm",
                    item.unread ? "font-semibold" : "font-medium text-muted-foreground"
                  )}
                >
                  {item.from}
                </span>
                <span className="text-xs text-muted-foreground">{item.time}</span>
              </div>
              <span className="truncate text-sm">{item.subject}</span>
              <span className="truncate text-xs text-muted-foreground">{item.preview}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-4 rounded-lg border bg-card p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary">{selected.tag}</Badge>
            <span className="text-xs text-muted-foreground">{selected.time} ago</span>
          </div>
          <h2 className="text-lg font-semibold text-balance">{selected.subject}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{selected.preview}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This item was routed to your inbox based on your role, department, and workspace
            context. Actions taken here are recorded in the audit trail and, where required, pass
            through governance approval before execution.
          </p>
          <div className="mt-auto flex items-center gap-2">
            <Button>
              <Check data-icon="inline-start" aria-hidden="true" />
              Take action
            </Button>
            <Button variant="outline">Snooze</Button>
            <Button variant="ghost">Dismiss</Button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------ Tasks ------------------------------ */

const tasks = [
  {
    title: "Review Twin-drafted renewal plan for Acme Corp",
    workspace: "Customer Success",
    due: "Today",
    priority: "High",
    done: false,
  },
  {
    title: "Approve Snowflake export capability request",
    workspace: "Governance",
    due: "Today",
    priority: "High",
    done: false,
  },
  {
    title: "Validate entity resolution for imported CRM records",
    workspace: "Data",
    due: "Tomorrow",
    priority: "Medium",
    done: false,
  },
  {
    title: "Update onboarding playbook in Knowledge Base",
    workspace: "Enablement",
    due: "Jul 28",
    priority: "Medium",
    done: false,
  },
  {
    title: "Connect HubSpot connector for marketing workspace",
    workspace: "Platform",
    due: "Jul 29",
    priority: "Low",
    done: true,
  },
  {
    title: "Weekly docs maintenance review",
    workspace: "Documentation",
    due: "Jul 27",
    priority: "Low",
    done: true,
  },
];

function TasksView() {
  const [items, setItems] = useState(tasks);
  const completed = items.filter((t) => t.done).length;
  return (
    <>
      <PageHeader
        title="Tasks"
        description={`${completed} of ${items.length} completed this week.`}
        actions={<Button>New task</Button>}
      />
      <Progress value={(completed / items.length) * 100} aria-label="Task completion" />
      <div className="flex flex-col rounded-lg border bg-card">
        {items.map((task, i) => (
          <div
            key={i}
            className={cn("flex items-center gap-3 px-4 py-3", i > 0 && "border-t border-border")}
          >
            <Checkbox
              checked={task.done}
              onCheckedChange={(checked) =>
                setItems((prev) =>
                  prev.map((t, j) => (j === i ? { ...t, done: checked === true } : t))
                )
              }
              aria-label={`Mark "${task.title}" as ${task.done ? "incomplete" : "complete"}`}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className={cn("text-sm", task.done && "text-muted-foreground line-through")}>
                {task.title}
              </span>
              <span className="text-xs text-muted-foreground">{task.workspace}</span>
            </div>
            <StatusBadge
              tone={
                task.priority === "High"
                  ? "negative"
                  : task.priority === "Medium"
                    ? "warning"
                    : "neutral"
              }
            >
              {task.priority}
            </StatusBadge>
            <span className="hidden w-20 text-right text-xs text-muted-foreground sm:block">
              {task.due}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------ My Queue ------------------------------ */

function MyQueueView() {
  return (
    <>
      <PageHeader
        title="My Queue"
        description="Work routed to you by role, department, and industry rules."
      />
      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active (6)</TabsTrigger>
          <TabsTrigger value="waiting">Waiting (3)</TabsTrigger>
          <TabsTrigger value="done">Completed</TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="mt-4">
          <DataTable
            caption="Active queue items"
            columns={[
              { key: "item", label: "Work Item" },
              { key: "source", label: "Routed From", className: "hidden md:table-cell" },
              { key: "sla", label: "SLA" },
              { key: "status", label: "Status" },
            ]}
            rows={[
              {
                item: "Renewal plan review — Acme Corp",
                source: "Twin recommendation",
                sla: "4h left",
                status: <StatusBadge tone="warning">In progress</StatusBadge>,
              },
              {
                item: "Connector health check — Salesforce",
                source: "Observability alert",
                sla: "8h left",
                status: <StatusBadge tone="neutral">Queued</StatusBadge>,
              },
              {
                item: "Data contract validation — Orders v2",
                source: "Pipeline gate",
                sla: "1d left",
                status: <StatusBadge tone="neutral">Queued</StatusBadge>,
              },
              {
                item: "Capability scope review — memory.promote",
                source: "Governance",
                sla: "1d left",
                status: <StatusBadge tone="warning">In progress</StatusBadge>,
              },
              {
                item: "Entity merge conflict — Globex / GlobexCo",
                source: "Entity resolution",
                sla: "2d left",
                status: <StatusBadge tone="neutral">Queued</StatusBadge>,
              },
              {
                item: "Onboarding checklist — new analyst",
                source: "HR workflow",
                sla: "3d left",
                status: <StatusBadge tone="neutral">Queued</StatusBadge>,
              },
            ]}
          />
        </TabsContent>
        <TabsContent value="waiting" className="mt-4">
          <DataTable
            caption="Waiting queue items"
            columns={[
              { key: "item", label: "Work Item" },
              { key: "blockedOn", label: "Blocked On" },
              { key: "since", label: "Waiting Since" },
            ]}
            rows={[
              {
                item: "Quarterly pipeline export",
                blockedOn: "Approval from Priya Sharma",
                since: "2 days",
              },
              {
                item: "HubSpot connector activation",
                blockedOn: "OAuth authorization",
                since: "1 day",
              },
              {
                item: "Org memory promotion batch",
                blockedOn: "Governance review",
                since: "6 hours",
              },
            ]}
          />
        </TabsContent>
        <TabsContent value="done" className="mt-4">
          <DataTable
            caption="Completed queue items"
            columns={[
              { key: "item", label: "Work Item" },
              { key: "completed", label: "Completed" },
              { key: "outcome", label: "Outcome" },
            ]}
            rows={[
              {
                item: "CRM import validation",
                completed: "Yesterday",
                outcome: <StatusBadge tone="positive">Passed</StatusBadge>,
              },
              {
                item: "Twin threshold calibration",
                completed: "2 days ago",
                outcome: <StatusBadge tone="positive">Applied</StatusBadge>,
              },
            ]}
          />
        </TabsContent>
      </Tabs>
    </>
  );
}

/* ------------------------------ Approvals ------------------------------ */

const approvals = [
  {
    title: "Snowflake export capability",
    requester: "Priya Sharma",
    scope: "INTEGRATION_USE",
    risk: "Medium",
    detail: "One-time export of Q3 pipeline data to the analytics warehouse.",
  },
  {
    title: "Memory promotion — 3 candidates",
    requester: "Hermes Agent",
    scope: "MEMORY_PROMOTE",
    risk: "Low",
    detail: "Promote validated observations from Customer Zero workspace to Org Memory.",
  },
  {
    title: "Destructive action — archive stale entities",
    requester: "Pipeline",
    scope: "ENTITY_ARCHIVE",
    risk: "High",
    detail: "Archive 412 entities with no activity in 18 months. Reversible for 30 days.",
  },
  {
    title: "New connector — Zendesk",
    requester: "Dev Patel",
    scope: "INTEGRATION_CONNECT",
    risk: "Low",
    detail: "Connect Zendesk for the support workspace with read-only ticket scope.",
  },
];

function ApprovalsView() {
  return (
    <>
      <PageHeader
        title="Approvals"
        description="Human-in-the-loop decisions required before governed execution."
      />
      <div className="flex flex-col gap-3">
        {approvals.map((a, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-lg border bg-card p-4 md:flex-row md:items-center"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{a.title}</span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {a.scope}
                </Badge>
                <StatusBadge
                  tone={
                    a.risk === "High" ? "negative" : a.risk === "Medium" ? "warning" : "positive"
                  }
                >
                  {a.risk} risk
                </StatusBadge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{a.detail}</p>
              <span className="text-xs text-muted-foreground">Requested by {a.requester}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button size="sm">
                <Check data-icon="inline-start" aria-hidden="true" />
                Approve
              </Button>
              <Button size="sm" variant="outline">
                <X data-icon="inline-start" aria-hidden="true" />
                Reject
              </Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------ Notifications ------------------------------ */

function NotificationsView() {
  return (
    <>
      <PageHeader
        title="Notifications"
        description="Everything that happened while you were away."
      />
      <FeedList
        items={[
          {
            actor: "Twin",
            action: "flagged an anomaly in",
            target: "renewal pipeline",
            time: "10 minutes ago",
          },
          {
            actor: "Governance",
            action: "auto-approved low-risk run of",
            target: "artifact.summarize",
            time: "45 minutes ago",
          },
          {
            actor: "Priya Sharma",
            action: "mentioned you in",
            target: "#customer-zero",
            time: "1 hour ago",
          },
          {
            actor: "Observability",
            action: "resolved alert on",
            target: "MCP Pool latency",
            time: "2 hours ago",
          },
          {
            actor: "Dev Patel",
            action: "shared a document with you:",
            target: "Q3 Integration Roadmap",
            time: "4 hours ago",
          },
          {
            actor: "Pipeline",
            action: "completed nightly sync for",
            target: "18 connectors",
            time: "9 hours ago",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------ Recent Work ------------------------------ */

function RecentWorkView() {
  return (
    <>
      <PageHeader title="Recent Work" description="Pick up where you left off." />
      <CardGrid>
        <EntityCard
          icon={FileText}
          title="Acme Corp — Renewal Plan"
          description="Twin-drafted mitigation plan with 3 recommended actions."
          meta="Edited 8m ago"
          status="Draft"
          tone="warning"
          action="Resume"
        />
        <EntityCard
          icon={Layers}
          title="Salesforce Connector Setup"
          description="Activation sequence complete, first data flow validated."
          meta="2h ago"
          status="Active"
          tone="positive"
          action="Open"
        />
        <EntityCard
          icon={Clock}
          title="Entity Merge Review"
          description="12 candidate merges from last night's resolution run."
          meta="Yesterday"
          status="Pending"
          tone="neutral"
          action="Review"
        />
        <EntityCard
          icon={FileText}
          title="Onboarding Playbook v3"
          description="Knowledge base article updated with activation metrics."
          meta="2 days ago"
          status="Published"
          tone="positive"
          action="Open"
        />
      </CardGrid>
    </>
  );
}

/* ------------------------------ Favorites ------------------------------ */

function FavoritesView() {
  return (
    <>
      <PageHeader title="Favorites" description="Pinned workspaces, documents, and capabilities." />
      <CardGrid>
        <EntityCard
          icon={Star}
          title="Customer Zero Workspace"
          description="Primary operating workspace for the IntegrateWise team."
          meta="Workspace"
          action="Open"
        />
        <EntityCard
          icon={Star}
          title="customer.health.calculate"
          description="Most-used capability across your workspaces this month."
          meta="Capability"
          action="Run"
        />
        <EntityCard
          icon={Star}
          title="Final Technical Architecture"
          description="16-slide canonical architecture deck, last presented in July."
          meta="Document"
          action="Open"
        />
        <EntityCard
          icon={Star}
          title="Weekly Docs Maintenance"
          description="Scheduled task running Monday mornings, Asia/Kolkata."
          meta="Automation"
          action="View"
        />
      </CardGrid>
    </>
  );
}

export const MY_WORK_VIEWS = {
  inbox: InboxView,
  tasks: TasksView,
  "my-queue": MyQueueView,
  approvals: ApprovalsView,
  notifications: NotificationsView,
  "recent-work": RecentWorkView,
  favorites: FavoritesView,
};
