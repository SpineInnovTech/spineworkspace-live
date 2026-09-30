"use client";

// Inbox Workbench — unified operational inbox from the Common sidebar.
// Aggregates email, chat, CRM, AI-generated follow-ups, connector events, workflow events.
// Part of the Self-Organizing Workspace: signals flow into Spine via Flow A/B/C, inbox surfaces them.
// From tools we extract context and business context, not raw dumps.

import { useState, startTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { useInboxList } from "@/lib/spine-network/hooks";
import {
  Archive,
  ArrowRight,
  Check,
  CheckCheck,
  ChevronRight,
  Circle,
  CornerDownLeft,
  Filter,
  Forward,
  Inbox,
  Link2,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Plus,
  RadioTower,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Star,
  Tag,
  X,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

type InboxSource = "email" | "slack" | "signal" | "approval" | "handoff";
type InboxUrgency = "urgent" | "high" | "normal" | "low";

interface InboxItem {
  id: string;
  source: InboxSource;
  sender: string;
  senderInitials: string;
  senderRole: string;
  entity: string;
  entityType: "account" | "deal" | "contact";
  subject: string;
  preview: string;
  timestamp: string;
  read: boolean;
  starred: boolean;
  urgency: InboxUrgency;
  tags: string[];
  linkedEntities: { id: string; name: string; type: string }[];
  extractedActions: { text: string; done: boolean }[];
  fullContent: string;
  twinContext: {
    summary: string;
    draftReply: string;
    proposedAction: string;
    confidence: number;
  };
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const INBOX_ITEMS: InboxItem[] = [
  {
    id: "INX-001",
    source: "email",
    sender: "Sarah Kimura",
    senderInitials: "SK",
    senderRole: "VP Procurement · Acme Corp",
    entity: "Acme Corp",
    entityType: "account",
    subject: "Re: Enterprise renewal discussion — Q4 timeline",
    preview:
      "We need to finalize the renewal terms before the board meeting on the 15th. There are two open...",
    timestamp: "9:14 AM",
    read: false,
    starred: true,
    urgency: "urgent",
    tags: ["Renewal", "Q4"],
    linkedEntities: [
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
      { id: "DEA-882", name: "Enterprise Renewal $480k", type: "Deal" },
      { id: "CON-119", name: "Sarah Kimura", type: "Contact" },
    ],
    extractedActions: [
      { text: "Confirm Q4 renewal terms by Friday", done: false },
      { text: "Share updated pricing deck", done: false },
      { text: "Schedule executive alignment call", done: false },
    ],
    fullContent: `Hi team,\n\nWe need to finalize the renewal terms before the board meeting on the 15th. There are two open items:\n\n1. The custom SLA clause from legal — still waiting on your legal team's sign-off.\n2. The multi-year pricing structure — we'd like to discuss a 3-year lock-in at the $480k/year rate.\n\nCan we get on a call this week? I'm available Thursday 2–4 PM EST.\n\nBest,\nSarah`,
    twinContext: {
      summary:
        "High-value renewal at risk. Sarah needs SLA sign-off and multi-year pricing. Last contact 8 days ago — close to churn threshold for Acme Corp.",
      draftReply:
        "Hi Sarah,\n\nThank you for the follow-up. I can confirm we're aligned on the $480k/year 3-year structure. I'll loop in our legal team for the SLA clause today and will get you a response by EOD Thursday.\n\nWould Thursday 3 PM EST work for a call?\n\nBest,",
      proposedAction: "Schedule executive alignment call + escalate SLA clause to legal",
      confidence: 91,
    },
  },
  {
    id: "INX-002",
    source: "slack",
    sender: "Marcus Webb",
    senderInitials: "MW",
    senderRole: "AE · SpineWorkspace",
    entity: "Bravo Industries",
    entityType: "deal",
    subject: "#deal-bravo · Champion flagged pricing concern",
    preview:
      "The champion just told me they're getting pushback from the CFO on the $180k ACV. They want...",
    timestamp: "8:52 AM",
    read: false,
    starred: false,
    urgency: "high",
    tags: ["Deal Risk", "CFO"],
    linkedEntities: [
      { id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" },
      { id: "ACC-212", name: "Bravo Industries", type: "Account" },
    ],
    extractedActions: [
      { text: "Prepare CFO-level ROI justification", done: false },
      { text: "Review discount authority with AE", done: true },
    ],
    fullContent: `The champion just told me they're getting pushback from the CFO on the $180k ACV. They want either a phased rollout pricing or a pilot at $60k first.\n\nI think we can close if we move fast. Should I offer the 12-month at $155k to avoid the pilot track? Need guidance before my call at 2 PM today.`,
    twinContext: {
      summary:
        "Deal at risk — CFO pushback on ACV. Champion is supportive but needs financial justification. Recommend offering Business Case doc rather than discounting.",
      draftReply:
        "Marcus — hold on the discount for now. Let's send the CFO Business Case template first. I'll prep it now and share in the channel within 30 min. If they still push back, we can discuss phased pricing.",
      proposedAction: "Generate CFO Business Case doc for Bravo Industries",
      confidence: 78,
    },
  },
  {
    id: "INX-003",
    source: "signal",
    sender: "Twin Co-worker",
    senderInitials: "TW",
    senderRole: "AI Signal · Spine",
    entity: "CloudMatrix Inc",
    entityType: "account",
    subject: "Renewal risk signal: CloudMatrix usage dropped 34%",
    preview:
      "Usage telemetry shows a 34% drop in API calls from CloudMatrix over the past 14 days. This pattern...",
    timestamp: "8:31 AM",
    read: false,
    starred: false,
    urgency: "urgent",
    tags: ["Churn Risk", "Health"],
    linkedEntities: [
      { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
      { id: "DEA-903", name: "Renewal $210k", type: "Deal" },
    ],
    extractedActions: [
      { text: "Assign to CSM for immediate outreach", done: false },
      { text: "Review last 3 support tickets", done: false },
      { text: "Schedule health check call", done: false },
    ],
    fullContent: `Usage telemetry shows a 34% drop in API calls from CloudMatrix over the past 14 days. This pattern matches 3 of the last 5 churned accounts at this stage.\n\nAccount health score has dropped from 74 to 51.\n\nRenewal is due in 47 days at $210k ARR. Recommend immediate CSM outreach and exec sponsorship.`,
    twinContext: {
      summary:
        "Critical churn signal. Usage down 34%, health score at 51/100. Pattern matches historical churns. Time-sensitive — renewal in 47 days.",
      draftReply: "",
      proposedAction: "Assign CSM + create rescue playbook task for CloudMatrix",
      confidence: 88,
    },
  },
  {
    id: "INX-004",
    source: "approval",
    sender: "Twin Co-worker",
    senderInitials: "TW",
    senderRole: "AI Proposal · Approvals",
    entity: "Meridian Financial",
    entityType: "deal",
    subject: "Approval request: Promote Meridian to Tier 1 support",
    preview:
      "Based on ARR trajectory and expansion signals, Twin proposes promoting Meridian Financial to Tier 1...",
    timestamp: "7:45 AM",
    read: true,
    starred: false,
    urgency: "high",
    tags: ["Approval", "Tier Change"],
    linkedEntities: [
      { id: "ACC-517", name: "Meridian Financial", type: "Account" },
      { id: "DEA-644", name: "Expansion $95k", type: "Deal" },
    ],
    extractedActions: [
      { text: "Review Tier 1 support capacity", done: false },
      { text: "Approve or reject tier promotion", done: false },
    ],
    fullContent: `Based on ARR trajectory and expansion signals, Twin proposes promoting Meridian Financial from Tier 2 to Tier 1 support.\n\nRationale:\n- Current ARR: $320k (+$95k expansion in progress)\n- Health Score: 87/100\n- 3 executive sponsors engaged\n- Projected 12-month ARR: $580k\n\nTier 1 entitlements: dedicated CSM, 4-hour SLA, quarterly business reviews.`,
    twinContext: {
      summary:
        "Strong expansion candidate. Meridian is tracking toward $580k ARR. Tier 1 promotion would increase retention probability by ~22% based on comparable accounts.",
      draftReply: "",
      proposedAction: "Approve Tier 1 promotion for Meridian Financial",
      confidence: 85,
    },
  },
  {
    id: "INX-005",
    source: "email",
    sender: "David Thornton",
    senderInitials: "DT",
    senderRole: "CEO · Nexus Dynamics",
    entity: "Nexus Dynamics",
    entityType: "account",
    subject: "Executive sponsorship request — strategic partnership",
    preview:
      "David would like to explore a formal partnership arrangement. He mentions their board is evaluating...",
    timestamp: "Yesterday",
    read: true,
    starred: true,
    urgency: "normal",
    tags: ["Partnership", "Executive"],
    linkedEntities: [
      { id: "ACC-288", name: "Nexus Dynamics", type: "Account" },
      { id: "CON-441", name: "David Thornton", type: "Contact" },
    ],
    extractedActions: [
      { text: "Reply with partnership intake form", done: true },
      { text: "Schedule intro call with leadership", done: false },
    ],
    fullContent: `Hi,\n\nI wanted to reach out directly. Our board is evaluating strategic technology partnerships for 2026 and your platform is on the shortlist.\n\nI'd love to have a 30-minute conversation with your leadership team to explore what a formal arrangement might look like — co-marketing, joint GTM, or integration partnership.\n\nWould love to connect this week if possible.\n\nDavid Thornton\nCEO, Nexus Dynamics`,
    twinContext: {
      summary:
        "High-value executive outreach. Nexus Dynamics CEO wants strategic partnership. They're a Series B company with 400+ employees — qualified partner profile.",
      draftReply:
        "Hi David,\n\nThank you for reaching out directly. We're always excited to explore strategic partnerships with companies like Nexus Dynamics.\n\nI'd love to set up that 30-minute conversation. I'm sending over a partnership intake form alongside this reply so we can prepare a more tailored discussion.\n\nHow does Thursday or Friday this week look for you?\n\nBest,",
      proposedAction: "Send partnership intake form + schedule leadership call",
      confidence: 74,
    },
  },
  {
    id: "INX-006",
    source: "handoff",
    sender: "Priya Nair",
    senderInitials: "PN",
    senderRole: "CSM · SpineWorkspace",
    entity: "Vertex Systems",
    entityType: "account",
    subject: "Handoff: Vertex onboarding escalation — week 3 blocker",
    preview:
      "Priya has handed off the Vertex onboarding issue to you for executive escalation. Their IT team is...",
    timestamp: "Yesterday",
    read: true,
    starred: false,
    urgency: "high",
    tags: ["Onboarding", "Escalation"],
    linkedEntities: [
      { id: "ACC-104", name: "Vertex Systems", type: "Account" },
      { id: "CON-330", name: "Priya Nair", type: "Contact" },
    ],
    extractedActions: [
      { text: "Escalate to engineering for SAML issue", done: false },
      { text: "Send executive update to Vertex CTO", done: false },
      { text: "Unblock within 48h", done: false },
    ],
    fullContent: `Hi,\n\nI'm escalating the Vertex onboarding issue. Their IT team is blocked on the SAML SSO integration — our docs reference an API endpoint that returns a 403 for their subdomain configuration.\n\nThis is week 3 of onboarding and the delay is affecting their launch date. The CTO has asked for an executive update.\n\nI've tried our standard troubleshooting path. This needs engineering involvement.\n\nHandoff notes attached.`,
    twinContext: {
      summary:
        "Onboarding blocker in week 3 — SAML SSO issue affecting launch. CTO wants exec update. Engineering escalation needed. At-risk account if not resolved in 48h.",
      draftReply:
        "Hi Priya, I'll take this. I'm escalating to engineering now and will send the CTO an update by 5 PM today.",
      proposedAction: "Create P1 engineering ticket + send CTO status email",
      confidence: 94,
    },
  },
  {
    id: "INX-007",
    source: "slack",
    sender: "Jordan Lee",
    senderInitials: "JL",
    senderRole: "RevOps · SpineWorkspace",
    entity: "Pipeline Health",
    entityType: "deal",
    subject: "#revenue-ops · Q3 pipeline gap: $380k",
    preview:
      "RevOps analysis shows a $380k gap between current pipeline and Q3 target. Three deals are at risk...",
    timestamp: "Mon",
    read: true,
    starred: false,
    urgency: "normal",
    tags: ["Pipeline", "Q3"],
    linkedEntities: [
      { id: "RPT-221", name: "Q3 Pipeline Report", type: "Report" },
      { id: "DEA-771", name: "Bravo Industries", type: "Deal" },
    ],
    extractedActions: [
      { text: "Review Q3 pipeline with sales team", done: false },
      { text: "Identify acceleration opportunities", done: false },
    ],
    fullContent: `RevOps analysis shows a $380k gap between current pipeline and Q3 target. Three deals are at risk:\n\n- Bravo Industries ($180k) — CFO pushback on pricing\n- Delta Tech ($120k) — Champion left the company\n- Summit Group ($80k) — Delayed procurement\n\nRecommend exec review before Friday's board prep.`,
    twinContext: {
      summary:
        "Q3 gap of $380k across 3 at-risk deals. Bravo is the largest and most recoverable. Delta needs new champion mapping. Summit may need payment terms adjustment.",
      draftReply: "",
      proposedAction: "Schedule Q3 pipeline review meeting for this week",
      confidence: 82,
    },
  },
  {
    id: "INX-008",
    source: "email",
    sender: "Linda Foster",
    senderInitials: "LF",
    senderRole: "Procurement · Pinnacle Group",
    entity: "Pinnacle Group",
    entityType: "deal",
    subject: "Contract terms — Final redlines for signature",
    preview:
      "Linda has sent the final redlined contract. Legal has reviewed. Two minor items remain before...",
    timestamp: "Mon",
    read: true,
    starred: false,
    urgency: "low",
    tags: ["Contract", "Legal"],
    linkedEntities: [
      { id: "ACC-555", name: "Pinnacle Group", type: "Account" },
      { id: "DEA-667", name: "$240k New Business", type: "Deal" },
    ],
    extractedActions: [
      { text: "Review final redlines with legal", done: true },
      { text: "Countersign and return contract", done: false },
    ],
    fullContent: `Hi,\n\nPlease find attached the final redlined contract for our $240k engagement. Our legal team has accepted all the standard terms.\n\nTwo items remain:\n1. Section 8.3 — Data residency clause (we need EU hosting confirmed)\n2. Section 12.1 — Liability cap (we've proposed 12 months of fees)\n\nOnce these are addressed, we're ready to sign. Target close: end of this week.\n\nBest,\nLinda`,
    twinContext: {
      summary:
        "Deal at signing stage. Two minor legal items remain. EU hosting confirmation and liability cap — both are standard clauses. Close this week.",
      draftReply:
        "Hi Linda,\n\nThank you for sending over the final redlines. I can confirm EU data residency is supported — I'll have our legal team sign off on Section 8.3 today.\n\nFor 12.1, the 12-month liability cap is acceptable. I'll have the countersigned contract back to you by Thursday.\n\nBest,",
      proposedAction: "Route contract to legal for EU hosting sign-off + countersign",
      confidence: 96,
    },
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

const SOURCE_META: Record<InboxSource, { icon: React.ElementType; label: string; color: string }> =
  {
    email: { icon: Mail, label: "Email", color: "text-blue-400" },
    slack: { icon: MessageSquare, label: "Slack", color: "text-emerald-400" },
    signal: { icon: RadioTower, label: "Signal", color: "text-amber-400" },
    approval: { icon: CheckCheck, label: "Approval", color: "text-violet-400" },
    handoff: { icon: ArrowRight, label: "Handoff", color: "text-orange-400" },
  };

const URGENCY_META: Record<InboxUrgency, { label: string; className: string }> = {
  urgent: { label: "Urgent", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  high: { label: "High", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  normal: { label: "Normal", className: "bg-muted text-muted-foreground border-border" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function InboxItemRow({
  item,
  selected,
  onSelect,
}: {
  item: InboxItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const srcMeta = SOURCE_META[item.source];
  const SourceIcon = srcMeta.icon;
  const urgencyMeta = URGENCY_META[item.urgency];

  return (
    <button
      onClick={onSelect}
      className={cn(
        "group flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition-colors",
        selected ? "bg-accent" : "hover:bg-muted/50",
        !item.read && "bg-card/80"
      )}
    >
      <div className="mt-0.5 flex flex-shrink-0 items-center gap-2">
        {!item.read ? (
          <Circle className="h-2 w-2 fill-primary text-primary" />
        ) : (
          <Circle className="h-2 w-2 text-transparent" />
        )}
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[11px] font-bold text-foreground">
          {item.senderInitials}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              "truncate text-sm",
              !item.read ? "font-semibold text-foreground" : "text-foreground/80"
            )}
          >
            {item.sender}
          </p>
          <span className="flex-shrink-0 text-[11px] text-muted-foreground">{item.timestamp}</span>
        </div>
        <p
          className={cn(
            "mt-0.5 truncate text-sm",
            !item.read ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          {item.subject}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.preview}</p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className={cn("flex items-center gap-1 text-[10px]", srcMeta.color)}>
            <SourceIcon className="h-3 w-3" />
            {srcMeta.label}
          </span>
          {(item.urgency === "urgent" || item.urgency === "high") && (
            <Badge
              variant="outline"
              className={cn("px-1.5 py-0 text-[10px]", urgencyMeta.className)}
            >
              {urgencyMeta.label}
            </Badge>
          )}
          {item.tags.slice(0, 1).map((tag) => (
            <Badge key={tag} variant="outline" className="px-1.5 py-0 text-[10px]">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {item.starred && (
        <Star className="mt-1 h-3.5 w-3.5 flex-shrink-0 fill-amber-400 text-amber-400" />
      )}
    </button>
  );
}

function InboxDetailPanel({
  item,
  onClose,
  onArchive,
  onMarkRead,
}: {
  item: InboxItem;
  onClose: () => void;
  onArchive: (id: string) => void;
  onMarkRead: (id: string) => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState(item.twinContext.draftReply);
  const [actionsState, setActionsState] = useState(item.extractedActions);
  const [twinDraftAccepted, setTwinDraftAccepted] = useState(false);

  const toggleAction = (idx: number) => {
    setActionsState((prev) => prev.map((a, i) => (i === idx ? { ...a, done: !a.done } : a)));
  };

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Header */}
      <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{item.senderRole}</p>
          <h2 className="mt-0.5 text-base font-semibold leading-snug text-foreground">
            {item.subject}
          </h2>
          <div className="mt-1.5 flex items-center gap-2">
            <Badge
              variant="outline"
              className={cn("text-[10px]", URGENCY_META[item.urgency].className)}
            >
              {URGENCY_META[item.urgency].label}
            </Badge>
            {item.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-[10px]">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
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
          <Forward className="h-3.5 w-3.5" />
          Forward
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => onArchive(item.id)}
        >
          <Archive className="h-3.5 w-3.5" />
          Archive
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => onMarkRead(item.id)}
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark read
        </Button>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs">
          <Plus className="h-3.5 w-3.5" />
          Task
        </Button>
        <div className="flex-1" />
        <Button size="icon" variant="ghost" className="h-7 w-7">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto">
        {/* Twin strip */}
        <div className="mx-4 mt-4 rounded-lg border border-primary/25 bg-primary/5 p-3">
          <div className="flex items-start gap-2">
            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-primary/20">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground">Twin</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {item.twinContext.summary}
              </p>
              {item.twinContext.proposedAction && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                    <ArrowRight className="h-3 w-3" />
                    {item.twinContext.proposedAction}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {item.twinContext.confidence}% confidence
                  </span>
                </div>
              )}
              {item.twinContext.draftReply && !twinDraftAccepted && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 gap-1.5 text-xs border-primary/25 text-primary hover:bg-primary/10"
                  onClick={() => {
                    setReplyText(item.twinContext.draftReply);
                    setReplyOpen(true);
                    setTwinDraftAccepted(true);
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  Use draft reply
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Message body */}
        <div className="mx-4 mt-3 rounded-lg border border-border bg-background p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-bold">
              {item.senderInitials}
            </div>
            <div>
              <p className="text-sm font-semibold">{item.sender}</p>
              <p className="text-xs text-muted-foreground">
                {item.senderRole} · {item.timestamp}
              </p>
            </div>
          </div>
          <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
            {item.fullContent}
          </div>
        </div>

        {/* Extracted actions */}
        {actionsState.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Extracted actions
            </p>
            <div className="flex flex-col gap-1">
              {actionsState.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => toggleAction(idx)}
                  className={cn(
                    "flex items-center gap-2 rounded-md border border-border px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
                    action.done && "opacity-50"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border",
                      action.done ? "border-primary bg-primary" : "border-muted-foreground/40"
                    )}
                  >
                    {action.done && <Check className="h-2.5 w-2.5 text-primary-foreground" />}
                  </div>
                  <span className={cn(action.done && "line-through")}>{action.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Linked entities */}
        {item.linkedEntities.length > 0 && (
          <div className="mx-4 mt-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Linked entities
            </p>
            <div className="flex flex-col gap-1">
              {item.linkedEntities.map((ent) => (
                <button
                  key={ent.id}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{ent.name}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {ent.type}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Reply composer */}
        {replyOpen && (
          <div className="mx-4 mt-3 mb-4 rounded-lg border border-border bg-background p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">
              Reply to {item.sender}
            </p>
            <Textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="min-h-[120px] resize-none border-0 bg-transparent p-0 text-sm focus-visible:ring-0"
              placeholder="Write your reply..."
            />
            <div className="mt-2 flex items-center justify-between">
              <div className="flex gap-1">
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
                  Cancel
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

// ─── Main Component ──────────────────────────────────────────────────────────

export function InboxWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "starred" | "urgent">("all");
  const [search, setSearch] = useState("");

  // Fetch inbox from MCP Pool
  const status = filter === "unread" ? "unread" : filter === "all" ? "all" : "all";
  const { data: inboxData, isLoading } = useInboxList(
    {
      status: status as "all" | "unread",
      limit: 50,
      offset: 0,
    },
    { revalidate: false }
  );

  // Transform MCP Pool response to InboxItem format (maintain backward compat with UI)
  const items: InboxItem[] = inboxData.items.map((item: any) => ({
    id: item.id,
    source: item.source as InboxSource,
    sender: item.sender || "Unknown",
    senderInitials: (item.sender || "U")
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase(),
    senderRole: item.sender || "System",
    entity: item.linkedEntities?.[0]?.name || "Unknown",
    entityType: (item.linkedEntities?.[0]?.type?.toLowerCase() as any) || "account",
    subject: item.subject,
    preview: item.preview,
    timestamp: item.timestamp,
    read: status !== "unread",
    starred: false,
    urgency: (item.urgency as InboxUrgency) || "normal",
    tags: [],
    linkedEntities: item.linkedEntities || [],
    extractedActions: [],
    fullContent: item.preview,
    twinContext: {
      summary: `Item from ${item.source}`,
      draftReply: "",
      proposedAction: "",
      confidence: 0.75,
    },
  }));

  // Initialize selectedId to first item once data loads
  if (!selectedId && items.length > 0 && !isLoading) {
    setSelectedId(items[0].id);
  }

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  const filteredItems = items
    .filter((item) => {
      if (filter === "starred") return item.starred;
      if (filter === "urgent") return item.urgency === "urgent" || item.urgency === "high";
      return true;
    })
    .filter(
      (item) =>
        search === "" ||
        item.subject.toLowerCase().includes(search.toLowerCase()) ||
        item.sender.toLowerCase().includes(search.toLowerCase()) ||
        item.entity.toLowerCase().includes(search.toLowerCase())
    );

  const unreadCount = items.filter((i) => !i.read).length;

  const archiveItem = (id: string) => {
    startTransition(() => {
      setSelectedId(null);
    });
  };

  const markRead = (id: string) => {
    // TODO: Wire to memory.propose for marking read in platform
  };

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "unread", label: `Unread · ${unreadCount}` },
    { key: "starred", label: "Starred" },
    { key: "urgent", label: "Urgent" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Inbox"]}
      title="Inbox"
      description="All signals, emails, handoffs, and approvals routed to you — prioritised by Twin."
      entity="work_item"
      projection="feed"
      projectionSwitcher={["feed", "table"]}
      activeProjection="feed"
      savedViews={["All", "Unread", "Starred", "Urgent"]}
      selected={
        selectedItem
          ? {
              id: selectedItem.id,
              title: selectedItem.subject,
              type: selectedItem.source,
              subtitle: selectedItem.senderRole,
            }
          : null
      }
    >
      <div className="-m-6 flex h-[calc(100%+3rem)] overflow-hidden">
        {/* Left: list */}
        <div className="flex w-[380px] flex-shrink-0 flex-col border-r border-border">
          {/* Search + filter bar */}
          <div className="border-b border-border px-3 py-2">
            <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inbox..."
                className="flex-1 bg-transparent text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring placeholder:text-muted-foreground"
              />
            </div>
            <div className="mt-2 flex items-center gap-0.5 overflow-x-auto">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    filter === f.key
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {f.label}
                </button>
              ))}
              <div className="ml-auto flex-shrink-0">
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </div>

          {/* Actions strip */}
          <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
            <span className="text-[11px] text-muted-foreground">{filteredItems.length} items</span>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-6 w-6" title="Mark all read">
                <CheckCheck className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6" title="Archive all read">
                <Archive className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6" title="Refresh">
                <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Inbox className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No items match this filter</p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <InboxItemRow
                  key={item.id}
                  item={item}
                  selected={selectedId === item.id}
                  onSelect={() => {
                    setSelectedId(item.id);
                    markRead(item.id);
                  }}
                />
              ))
            )}
          </div>
        </div>

        {/* Right: detail */}
        <div className="min-w-0 flex-1 overflow-hidden">
          {selectedItem ? (
            <InboxDetailPanel
              item={selectedItem}
              onClose={() => setSelectedId(null)}
              onArchive={archiveItem}
              onMarkRead={markRead}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <Inbox className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Select an item to read</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
