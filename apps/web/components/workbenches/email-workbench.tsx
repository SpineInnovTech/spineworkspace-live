"use client";

// Email Workbench — multi-provider inbox from the Common sidebar.
// User never leaves Workbench for Gmail/Outlook — reply, forward, CRM-link all happen here.
// Part of the zero-juggling contract: one Workbench across every authorized system.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  Archive,
  ChevronDown,
  ChevronRight,
  CornerDownLeft,
  CornerUpRight,
  Forward,
  Inbox,
  Link2,
  MoreHorizontal,
  Paperclip,
  Send,
  Sparkles,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type EmailFolder = "inbox" | "sent" | "archive" | "starred" | "spam";

interface EmailMessage {
  id: string;
  from: string;
  fromInitials: string;
  fromRole: string;
  to: string[];
  subject: string;
  preview: string;
  timestamp: string;
  date: string;
  read: boolean;
  starred: boolean;
  folder: EmailFolder;
  hasAttachment: boolean;
  body: string;
  linkedEntities: { id: string; name: string; type: string }[];
  sentiment: "positive" | "neutral" | "negative" | "urgent";
  twinSummary: string;
  draftReply: string;
  thread: {
    from: string;
    fromInitials: string;
    fromRole: string;
    timestamp: string;
    body: string;
  }[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const EMAILS: EmailMessage[] = [
  {
    id: "EML-001",
    from: "Sarah Kimura",
    fromInitials: "SK",
    fromRole: "VP Procurement · Acme Corp",
    to: ["you@spineworkspace.com"],
    subject: "Enterprise renewal — Q4 timeline and terms",
    preview: "We need to finalize renewal terms before the board meeting on the 15th...",
    timestamp: "9:14 AM",
    date: "Today",
    read: false,
    starred: true,
    folder: "inbox",
    hasAttachment: false,
    body: `Hi team,\n\nWe need to finalize the renewal terms before the board meeting on the 15th. There are two open items:\n\n1. The custom SLA clause from legal — still waiting on your legal team's sign-off.\n2. The multi-year pricing structure — we'd like to discuss a 3-year lock-in at the $480k/year rate.\n\nCan we get on a call this week? I'm available Thursday 2–4 PM EST.\n\nBest,\nSarah`,
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
    ],
    sentiment: "urgent",
    twinSummary:
      "High-value renewal at risk. SLA and pricing need resolution. Board deadline on the 15th. Recommend prioritising legal escalation today.",
    draftReply:
      "Hi Sarah,\n\nThank you for the follow-up. I can confirm we're aligned on the 3-year $480k structure. I'll loop in legal for the SLA clause today and get you a response by EOD Thursday.\n\nWould Thursday 3 PM EST work?\n\nBest,",
    thread: [
      {
        from: "You",
        fromInitials: "NP",
        fromRole: "CEO · SpineWorkspace",
        timestamp: "Tue 4:30 PM",
        body: "Hi Sarah,\n\nThanks for the context on Q4 planning. We're on track for the renewal discussion and will have our proposal ready by end of next week.\n\nLet's aim for a brief call the week of the 8th.\n\nBest,",
      },
      {
        from: "Sarah Kimura",
        fromInitials: "SK",
        fromRole: "VP Procurement · Acme Corp",
        timestamp: "Wed 10:02 AM",
        body: "Sounds good. Please make sure legal is aligned before we get on the call — last time we lost two weeks on the SLA clause.\n\nAlso, our CFO wants to discuss the multi-year option. Can you prepare a pricing comparison?\n\nSarah",
      },
    ],
  },
  {
    id: "EML-002",
    from: "Raj Mehta",
    fromInitials: "RM",
    fromRole: "CTO · Delta Tech",
    to: ["you@spineworkspace.com", "marcus@spineworkspace.com"],
    subject: "Integration architecture review — next steps",
    preview: "Following our call last week, I wanted to summarize the technical requirements...",
    timestamp: "8:05 AM",
    date: "Today",
    read: false,
    starred: false,
    folder: "inbox",
    hasAttachment: true,
    body: `Hi,\n\nFollowing our call last week, I wanted to summarize the technical requirements for the integration:\n\n1. We need a Kafka-compatible event stream connector\n2. Data residency must remain in EU (GDPR compliance)\n3. SOC 2 Type II attestation required before procurement sign-off\n\nI've attached our architecture diagram. Can your team confirm capability availability by Friday?\n\nRaj`,
    linkedEntities: [
      { id: "ACC-212", name: "Delta Tech", type: "Account" },
      { id: "DEA-771", name: "New Business $120k", type: "Deal" },
    ],
    sentiment: "neutral",
    twinSummary:
      "Technical due diligence phase. Delta Tech needs Kafka connector, EU residency, and SOC 2 attestation confirmed. All three are available — just need written confirmation.",
    draftReply:
      "Hi Raj,\n\nThank you for the summary. I can confirm:\n\n1. Kafka-compatible event streaming is available via our Connector Marketplace\n2. EU data residency is fully supported\n3. Our SOC 2 Type II report is available — I'll have it sent over today\n\nExpect a formal capabilities response from our solutions team by Friday.\n\nBest,",
    thread: [],
  },
  {
    id: "EML-003",
    from: "Linda Foster",
    fromInitials: "LF",
    fromRole: "Procurement · Pinnacle Group",
    to: ["you@spineworkspace.com"],
    subject: "Contract redlines — ready to countersign",
    preview:
      "Please find attached the final redlines. Our legal team has accepted all standard terms...",
    timestamp: "Yesterday",
    date: "Yesterday",
    read: true,
    starred: false,
    folder: "inbox",
    hasAttachment: true,
    body: `Hi,\n\nPlease find attached the final redlined contract for our $240k engagement.\n\nTwo items remain:\n1. Section 8.3 — Data residency clause (EU hosting confirmed?)\n2. Section 12.1 — Liability cap at 12 months of fees\n\nOnce addressed, we're ready to sign. Target: end of this week.\n\nBest,\nLinda`,
    linkedEntities: [
      { id: "ACC-555", name: "Pinnacle Group", type: "Account" },
      { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    ],
    sentiment: "positive",
    twinSummary:
      "Deal at closing stage. Two minor legal items remain — both are standard. EU hosting confirmed. Countersign and return by Thursday to close this week.",
    draftReply:
      "Hi Linda,\n\nEU data residency is confirmed for Section 8.3. The 12-month liability cap in 12.1 is acceptable.\n\nI'll have our countersigned contract returned to you by Thursday.\n\nBest,",
    thread: [],
  },
  {
    id: "EML-004",
    from: "Amanda Ross",
    fromInitials: "AR",
    fromRole: "Head of Operations · Summit Group",
    to: ["you@spineworkspace.com"],
    subject: "Delayed procurement — updated timeline",
    preview: "Our procurement cycle has been pushed to Q4 due to a budget freeze...",
    timestamp: "Mon",
    date: "Mon",
    read: true,
    starred: false,
    folder: "inbox",
    hasAttachment: false,
    body: `Hi,\n\nOur procurement cycle has been pushed to Q4 due to an internal budget freeze across all software categories. This is a company-wide policy, not specific to your solution.\n\nWe remain very interested and would like to reconnect in October.\n\nAmanda`,
    linkedEntities: [
      { id: "ACC-889", name: "Summit Group", type: "Account" },
      { id: "DEA-901", name: "New Business $80k", type: "Deal" },
    ],
    sentiment: "neutral",
    twinSummary:
      "Procurement delayed to Q4 — budget freeze. Not a lost deal. Mark as Q4 and schedule follow-up reminder for October 1st.",
    draftReply:
      "Hi Amanda,\n\nThank you for the update — I completely understand. We'll plan to reconnect in October.\n\nI'll reach back out the first week of the month to pick up where we left off. Wishing your team a great Q3!\n\nBest,",
    thread: [],
  },
  {
    id: "EML-005",
    from: "Michael Brennan",
    fromInitials: "MB",
    fromRole: "CEO · Nexus Ventures",
    to: ["you@spineworkspace.com"],
    subject: "Investor intro — requesting materials for LP",
    preview:
      "One of our LPs is exploring enterprise software investments and asked specifically about...",
    timestamp: "Sun",
    date: "Sun",
    read: true,
    starred: true,
    folder: "inbox",
    hasAttachment: false,
    body: `Hi,\n\nOne of our LPs is exploring enterprise software investments and asked specifically about your company.\n\nCould you send me a brief overview deck and recent metrics? I'd like to make a warm intro.\n\nMichael`,
    linkedEntities: [{ id: "CON-771", name: "Michael Brennan", type: "Contact" }],
    sentiment: "positive",
    twinSummary:
      "Inbound investor interest via trusted VC. Send investor deck + metrics summary. This is a qualified warm intro — high priority relationship signal.",
    draftReply:
      "Hi Michael,\n\nThank you for thinking of us — that's fantastic to hear.\n\nI'm attaching our latest investor overview and key metrics. Happy to set up a brief call with your LP whenever convenient.\n\nBest,",
    thread: [],
  },
  {
    id: "EML-006",
    from: "Priya Nair",
    fromInitials: "PN",
    fromRole: "CSM · SpineWorkspace",
    to: ["you@spineworkspace.com"],
    subject: "Vertex Systems — onboarding escalation update",
    preview:
      "Engineering has identified the SAML SSO issue. Fix is scheduled for deployment tomorrow...",
    timestamp: "Sat",
    date: "Sat",
    read: true,
    starred: false,
    folder: "inbox",
    hasAttachment: false,
    body: `Hi,\n\nEngineering has identified the root cause of the SAML SSO issue. The API endpoint was returning 403 due to a misconfigured tenant ID parser on our side.\n\nFix is scheduled for deployment tomorrow at 8 AM ET. I'll send Vertex's CTO a status update today.\n\nOnboarding should be back on track by mid-week.\n\nPriya`,
    linkedEntities: [{ id: "ACC-104", name: "Vertex Systems", type: "Account" }],
    sentiment: "positive",
    twinSummary:
      "Onboarding blocker resolved. Engineering fix deploying tomorrow. Good news to share with Vertex CTO proactively to rebuild confidence.",
    draftReply: "",
    thread: [],
  },
];

// ─── Folder sidebar ───────────────────────────────────────────────────────────

const FOLDERS: { key: EmailFolder; label: string; count?: number }[] = [
  {
    key: "inbox",
    label: "Inbox",
    count: EMAILS.filter((e) => e.folder === "inbox" && !e.read).length,
  },
  { key: "starred", label: "Starred", count: EMAILS.filter((e) => e.starred).length },
  { key: "sent", label: "Sent" },
  { key: "archive", label: "Archive" },
  { key: "spam", label: "Spam" },
];

const SENTIMENT_META = {
  positive: {
    label: "Positive",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  },
  neutral: { label: "Neutral", className: "bg-muted text-muted-foreground border-border" },
  negative: { label: "Negative", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  urgent: { label: "Urgent", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
};

// ─── Thread message ───────────────────────────────────────────────────────────

function ThreadMessage({
  from,
  fromInitials,
  fromRole,
  timestamp,
  body,
}: {
  from: string;
  fromInitials: string;
  fromRole: string;
  timestamp: string;
  body: string;
}) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="rounded-lg border border-border bg-background">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
          {fromInitials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{from}</p>
          <p className="text-xs text-muted-foreground">{fromRole}</p>
        </div>
        <span className="flex-shrink-0 text-xs text-muted-foreground">{timestamp}</span>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {expanded && (
        <div className="border-t border-border px-4 py-3">
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">{body}</p>
        </div>
      )}
    </div>
  );
}

// ─── Email detail ─────────────────────────────────────────────────────────────

function EmailDetail({ email, onClose }: { email: EmailMessage; onClose: () => void }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState(email.draftReply);
  const [draftUsed, setDraftUsed] = useState(false);

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Header */}
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-foreground">{email.subject}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {email.fromRole} · {email.date}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <Star
              className={cn(
                "h-4 w-4",
                email.starred ? "fill-amber-400 text-amber-400" : "text-muted-foreground"
              )}
            />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex flex-shrink-0 items-center gap-1 border-b border-border px-4 py-2">
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => setReplyOpen((v) => !v)}
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
          Reply
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <CornerUpRight className="h-3.5 w-3.5" />
          Reply All
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Forward className="h-3.5 w-3.5" />
          Forward
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Archive className="h-3.5 w-3.5" />
          Archive
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
        <div className="flex-1" />
        <Button size="icon" variant="ghost" className="h-7 w-7">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 overflow-y-auto flex-col gap-3 p-4">
        {/* Twin strip */}
        <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
          <div className="flex items-start gap-2">
            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-primary/20">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold">Twin</p>
                <Badge
                  variant="outline"
                  className={cn("text-[10px]", SENTIMENT_META[email.sentiment].className)}
                >
                  {SENTIMENT_META[email.sentiment].label}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {email.twinSummary}
              </p>
              {email.draftReply && !draftUsed && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 gap-1.5 text-xs border-primary/25 text-primary hover:bg-primary/10"
                  onClick={() => {
                    setReplyText(email.draftReply);
                    setReplyOpen(true);
                    setDraftUsed(true);
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  Use draft reply
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Linked entities */}
        {email.linkedEntities.length > 0 && (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked entities
            </p>
            <div className="flex flex-wrap gap-1.5">
              {email.linkedEntities.map((ent) => (
                <button
                  key={ent.id}
                  className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2.5 py-1 text-xs hover:bg-muted"
                >
                  <Link2 className="h-3 w-3 text-muted-foreground" />
                  <span className="font-medium">{ent.name}</span>
                  <span className="text-muted-foreground">· {ent.type}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Thread */}
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Thread · {email.thread.length + 1} messages
          </p>
          <div className="flex flex-col gap-2">
            {email.thread.map((msg, i) => (
              <ThreadMessage key={i} {...msg} />
            ))}
            <div className="rounded-lg border border-border bg-background">
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-bold">
                  {email.fromInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{email.from}</p>
                  <p className="text-xs text-muted-foreground">{email.fromRole}</p>
                </div>
                <span className="flex-shrink-0 text-xs text-muted-foreground">
                  {email.timestamp}
                </span>
                {email.hasAttachment && <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />}
              </div>
              <div className="border-t border-border px-4 py-3">
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                  {email.body}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reply composer */}
        {replyOpen && (
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">
              Reply to {email.from}
            </p>
            <Textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="min-h-[120px] resize-none border-0 bg-transparent p-0 text-sm focus-visible:ring-0"
              placeholder="Write your reply..."
            />
            <Separator className="my-2" />
            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                  <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                  <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setReplyOpen(false)}
                  className="text-xs"
                >
                  Discard
                </Button>
                <Button size="sm" className="gap-1.5 text-xs">
                  <Send className="h-3.5 w-3.5" />
                  Send
                </Button>
              </div>
            </div>
          </div>
        )}
        <div className="h-4" />
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function EmailWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [activeFolder, setActiveFolder] = useState<EmailFolder>("inbox");
  const [selectedId, setSelectedId] = useState<string | null>(EMAILS[0].id);

  const folderEmails = EMAILS.filter((e) => {
    if (activeFolder === "starred") return e.starred;
    return e.folder === activeFolder;
  });

  const selectedEmail = EMAILS.find((e) => e.id === selectedId) ?? null;

  return (
    <ProjectionShell
      breadcrumb={["Communications", "Email"]}
      title="Email"
      description="Your email threads, enriched with Spine entity links and Twin Co-worker context."
      entity="message"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["Inbox", "Starred", "Sent", "Archive"]}
      selected={
        selectedEmail
          ? {
              id: selectedEmail.id,
              title: selectedEmail.subject,
              type: "email",
              subtitle: selectedEmail.fromRole,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* Left: folder sidebar */}
        <div className="flex w-[180px] flex-shrink-0 flex-col border-r border-border bg-card/50 py-3">
          <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Folders
          </p>
          {FOLDERS.map((folder) => (
            <button
              key={folder.key}
              onClick={() => {
                setActiveFolder(folder.key);
                setSelectedId(null);
              }}
              className={cn(
                "flex items-center justify-between rounded-md mx-2 px-2.5 py-1.5 text-sm transition-colors",
                activeFolder === folder.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span>{folder.label}</span>
              {folder.count != null && folder.count > 0 && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  {folder.count}
                </Badge>
              )}
            </button>
          ))}
        </div>

        {/* Center: thread list */}
        <div className="flex w-[340px] flex-shrink-0 flex-col border-r border-border">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <p className="text-sm font-medium capitalize">{activeFolder}</p>
            <span className="text-xs text-muted-foreground">{folderEmails.length} threads</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {folderEmails.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Inbox className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No emails here</p>
              </div>
            ) : (
              folderEmails.map((email) => (
                <button
                  key={email.id}
                  onClick={() => setSelectedId(email.id)}
                  className={cn(
                    "flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition-colors",
                    selectedId === email.id ? "bg-accent" : "hover:bg-muted/50",
                    !email.read && "bg-card/80"
                  )}
                >
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
                    {email.fromInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={cn(
                          "truncate text-sm",
                          !email.read ? "font-semibold" : "text-muted-foreground"
                        )}
                      >
                        {email.from}
                      </p>
                      <span className="flex-shrink-0 text-[11px] text-muted-foreground">
                        {email.timestamp}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "mt-0.5 truncate text-xs",
                        !email.read ? "font-medium text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {email.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{email.preview}</p>
                  </div>
                  {email.starred && (
                    <Star className="mt-1 h-3.5 w-3.5 flex-shrink-0 fill-amber-400 text-amber-400" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right: email detail */}
        <div className="min-w-0 flex-1 overflow-hidden">
          {selectedEmail ? (
            <EmailDetail email={selectedEmail} onClose={() => setSelectedId(null)} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <Inbox className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Select an email to read</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
