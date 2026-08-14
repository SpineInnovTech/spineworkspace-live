"use client";

import { useState } from "react";

import { RealChatView } from "./chat-view";

import {
  FileText,
  PenLine,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Send,
  Video,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CardGrid,
  DataTable,
  EntityCard,
  FeedList,
  PageHeader,
  StatusBadge,
} from "@/components/iw/primitives";
import { cn } from "@/lib/utils";

/* ------------------------------ Activity Feed ------------------------------ */

function ActivityFeedView() {
  return (
    <>
      <PageHeader
        title="Activity Feed"
        description="A unified stream across every connected system and workspace."
      />
      <FeedList
        items={[
          {
            actor: "Twin",
            action: "summarized 14 support tickets for",
            target: "Acme Corp",
            time: "Just now",
          },
          {
            actor: "Salesforce",
            action: "synced 86 opportunity updates into",
            target: "the Spine",
            time: "12 minutes ago",
          },
          {
            actor: "Priya Sharma",
            action: "closed a renewal for",
            target: "Globex ($84,000 ARR)",
            time: "35 minutes ago",
          },
          {
            actor: "Gmail Connector",
            action: "linked 23 emails to",
            target: "work entities",
            time: "1 hour ago",
          },
          {
            actor: "Dev Patel",
            action: "published a new playbook to",
            target: "Organization Memory",
            time: "2 hours ago",
          },
          {
            actor: "Zoom Connector",
            action: "attached a transcript to",
            target: "Weekly Customer Sync",
            time: "3 hours ago",
          },
          {
            actor: "Pipeline",
            action: "promoted 3 candidate memories to",
            target: "Work Memory",
            time: "5 hours ago",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------ Email ------------------------------ */

const emails = [
  {
    id: 1,
    from: "Sarah Chen",
    subject: "Re: Acme renewal terms",
    preview:
      "Thanks for the updated proposal — legal has two remaining comments on the SLA section.",
    time: "9:42 AM",
    unread: true,
    entity: "Acme Corp",
  },
  {
    id: 2,
    from: "Marcus Webb",
    subject: "Integration kickoff agenda",
    preview:
      "Attaching the agenda for Thursday. Can your team confirm the OAuth scopes beforehand?",
    time: "8:15 AM",
    unread: true,
    entity: "Globex",
  },
  {
    id: 3,
    from: "Notifications",
    subject: "Your weekly workspace digest",
    preview: "128 Twin actions, 4 approvals, 18 healthy connectors. Full report inside.",
    time: "Yesterday",
    unread: false,
    entity: null,
  },
  {
    id: 4,
    from: "Elena Ruiz",
    subject: "Data contract feedback",
    preview: "The Orders v2 contract looks good. One question about the retention policy field.",
    time: "Yesterday",
    unread: false,
    entity: "Data Platform",
  },
];

function EmailView() {
  const [selected, setSelected] = useState(emails[0]);
  return (
    <>
      <PageHeader
        title="Email"
        description="Connected inbox with entity linking into the Spine."
        actions={
          <Button>
            <PenLine data-icon="inline-start" aria-hidden="true" />
            Compose
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="flex flex-col rounded-lg border bg-card lg:col-span-2">
          {emails.map((email, i) => (
            <button
              key={email.id}
              type="button"
              onClick={() => setSelected(email)}
              className={cn(
                "flex flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-accent",
                i > 0 && "border-t border-border",
                selected.id === email.id && "bg-accent"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-sm",
                    email.unread ? "font-semibold" : "font-medium text-muted-foreground"
                  )}
                >
                  {email.from}
                </span>
                <span className="text-xs text-muted-foreground">{email.time}</span>
              </div>
              <span className="truncate text-sm">{email.subject}</span>
              <span className="truncate text-xs text-muted-foreground">{email.preview}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-4 rounded-lg border bg-card p-6 lg:col-span-3">
          <div className="flex items-center gap-3">
            <Avatar className="size-9">
              <AvatarFallback className="text-xs">
                {selected.from
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-medium">{selected.from}</span>
              <span className="text-xs text-muted-foreground">{selected.time}</span>
            </div>
            {selected.entity ? (
              <Badge variant="secondary" className="ml-auto">
                Linked: {selected.entity}
              </Badge>
            ) : null}
          </div>
          <h2 className="text-lg font-semibold text-balance">{selected.subject}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{selected.preview}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This email was ingested through the connected mail provider and automatically linked to
            its work entity. Attachments are stored in the Artifact Fabric with extraction and
            embedding for search.
          </p>
          <div className="mt-auto flex items-center gap-2">
            <Button>Reply</Button>
            <Button variant="outline">Forward</Button>
            <Button variant="ghost">Summarize with Twin</Button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------ Calendar ------------------------------ */

const days = ["Mon 27", "Tue 28", "Wed 29", "Thu 30", "Fri 31"];
const events: Record<string, { time: string; title: string; kind: string }[]> = {
  "Mon 27": [
    { time: "9:00", title: "Weekly docs maintenance review", kind: "Automation" },
    { time: "14:00", title: "Acme renewal sync", kind: "Customer" },
  ],
  "Tue 28": [{ time: "11:00", title: "Platform standup", kind: "Team" }],
  "Wed 29": [
    { time: "10:00", title: "Governance council", kind: "Governance" },
    { time: "15:30", title: "1:1 with Priya", kind: "Team" },
  ],
  "Thu 30": [{ time: "13:00", title: "Globex integration kickoff", kind: "Customer" }],
  "Fri 31": [{ time: "16:00", title: "Twin calibration review", kind: "Platform" }],
};

function CalendarView() {
  return (
    <>
      <PageHeader
        title="Calendar"
        description="July 27 – 31 · Synced from your connected calendar."
        actions={<Button>New event</Button>}
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
        {days.map((day) => (
          <div key={day} className="flex flex-col gap-2 rounded-lg border bg-card p-3">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {day}
            </span>
            <div className="flex flex-col gap-2">
              {(events[day] ?? []).map((event, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-0.5 rounded-md border border-primary/25 bg-secondary p-2"
                >
                  <span className="font-mono text-xs text-primary">{event.time}</span>
                  <span className="text-sm leading-snug">{event.title}</span>
                  <span className="text-xs text-muted-foreground">{event.kind}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------ Meetings ------------------------------ */

function MeetingsView() {
  return (
    <>
      <PageHeader
        title="Meetings"
        description="Recordings, transcripts, and Twin summaries from connected conferencing."
      />
      <CardGrid>
        <EntityCard
          icon={Video}
          title="Weekly Customer Sync"
          description="45 min · Transcript linked to Acme Corp. Twin extracted 4 action items."
          meta="Today, 10:00 AM"
          status="Summarized"
          tone="positive"
          action="Open"
        />
        <EntityCard
          icon={Video}
          title="Governance Council"
          description="60 min · 2 policy changes approved, decision register updated."
          meta="Yesterday"
          status="Summarized"
          tone="positive"
          action="Open"
        />
        <EntityCard
          icon={Video}
          title="Globex Integration Kickoff"
          description="Scheduled · Agenda drafted by Twin from prior email threads."
          meta="Thu, 1:00 PM"
          status="Upcoming"
          tone="neutral"
          action="Prepare"
        />
        <EntityCard
          icon={Video}
          title="Q3 Roadmap Review"
          description="90 min · Recording processing, transcript pending extraction."
          meta="2 days ago"
          status="Processing"
          tone="warning"
          action="View"
        />
      </CardGrid>
    </>
  );
}

/* ------------------------------ Chat ------------------------------ */

const chatMessages = [
  {
    from: "Priya Sharma",
    me: false,
    text: "The Acme renewal plan from Twin looks solid. Did you review the pricing section?",
    time: "10:02",
  },
  {
    from: "You",
    me: true,
    text: "Yes — I adjusted the discount tier. Sending it for approval now.",
    time: "10:04",
  },
  {
    from: "Priya Sharma",
    me: false,
    text: "Great. Governance should auto-approve since it is within policy bounds.",
    time: "10:05",
  },
  {
    from: "You",
    me: true,
    text: "Approved and executed. The customer email draft is in your queue.",
    time: "10:11",
  },
];

function ChatView() {
  const [messages, setMessages] = useState(chatMessages);
  const [draft, setDraft] = useState("");

  function send() {
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { from: "You", me: true, text, time: "Now" }]);
    setDraft("");
  }

  return (
    <>
      <PageHeader title="Chat" description="#customer-zero · 8 members" />
      <div className="flex min-h-96 flex-1 flex-col rounded-lg border bg-card">
        <div className="flex flex-1 flex-col gap-4 p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn("flex max-w-md flex-col gap-1", m.me && "self-end items-end")}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">{m.from}</span>
                <span className="text-xs text-muted-foreground">{m.time}</span>
              </div>
              <div
                className={cn(
                  "rounded-lg px-3 py-2 text-sm leading-relaxed",
                  m.me
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                )}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t p-3">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                send();
              }
            }}
            placeholder="Message #customer-zero"
            aria-label="Message input"
          />
          <Button onClick={send} size="icon" aria-label="Send message">
            <Send aria-hidden="true" />
          </Button>
        </div>
      </div>
    </>
  );
}

/* ------------------------------ Calls ------------------------------ */

function CallsView() {
  return (
    <>
      <PageHeader title="Calls" description="Call history with transcripts linked to entities." />
      <DataTable
        caption="Call history"
        columns={[
          { key: "type", label: "", className: "w-10" },
          { key: "contact", label: "Contact" },
          { key: "entity", label: "Linked Entity", className: "hidden md:table-cell" },
          { key: "duration", label: "Duration" },
          { key: "when", label: "When" },
          { key: "status", label: "Transcript" },
        ]}
        rows={[
          {
            type: <PhoneIncoming className="size-4 text-primary" aria-label="Incoming call" />,
            contact: "Sarah Chen (Acme)",
            entity: "Acme Corp",
            duration: "24m",
            when: "Today, 9:10 AM",
            status: <StatusBadge tone="positive">Linked</StatusBadge>,
          },
          {
            type: <PhoneOutgoing className="size-4 text-chart-2" aria-label="Outgoing call" />,
            contact: "Marcus Webb (Globex)",
            entity: "Globex",
            duration: "41m",
            when: "Yesterday",
            status: <StatusBadge tone="positive">Linked</StatusBadge>,
          },
          {
            type: <PhoneMissed className="size-4 text-destructive" aria-label="Missed call" />,
            contact: "Elena Ruiz",
            entity: "Data Platform",
            duration: "—",
            when: "Yesterday",
            status: <StatusBadge tone="neutral">None</StatusBadge>,
          },
          {
            type: <PhoneIncoming className="size-4 text-primary" aria-label="Incoming call" />,
            contact: "Support Line",
            entity: "Initech",
            duration: "12m",
            when: "Jul 22",
            status: <StatusBadge tone="warning">Processing</StatusBadge>,
          },
        ]}
      />
      <Button variant="outline" className="self-start">
        <Phone data-icon="inline-start" aria-hidden="true" />
        Start a call
      </Button>
    </>
  );
}

/* ------------------------------ Documents Shared ------------------------------ */

function DocumentsSharedView() {
  return (
    <>
      <PageHeader
        title="Documents Shared"
        description="Artifacts shared with you, stored in the Artifact Fabric."
      />
      <CardGrid>
        <EntityCard
          icon={FileText}
          title="Q3 Integration Roadmap"
          description="Shared by Dev Patel · Linked to Platform workspace."
          meta="PDF · 2.4 MB"
          status="Embedded"
          tone="positive"
          action="Open"
        />
        <EntityCard
          icon={FileText}
          title="Acme Master Service Agreement"
          description="Shared by Sarah Chen · Sensitive, access-controlled."
          meta="DOCX · 890 KB"
          status="Restricted"
          tone="warning"
          action="Request"
        />
        <EntityCard
          icon={FileText}
          title="Final Technical Architecture"
          description="Shared by you · 16-slide canonical deck."
          meta="PPTX · 8.1 MB"
          status="Embedded"
          tone="positive"
          action="Open"
        />
        <EntityCard
          icon={FileText}
          title="Onboarding Metrics Sheet"
          description="Shared by Elena Ruiz · Auto-extracted into search index."
          meta="XLSX · 340 KB"
          status="Embedded"
          tone="positive"
          action="Open"
        />
      </CardGrid>
    </>
  );
}

export const COMMUNICATIONS_VIEWS = {
  "activity-feed": ActivityFeedView,
  email: EmailView,
  calendar: CalendarView,
  meetings: MeetingsView,
  triage: ChatView,
  calls: CallsView,
  "documents-shared": DocumentsSharedView,
};
