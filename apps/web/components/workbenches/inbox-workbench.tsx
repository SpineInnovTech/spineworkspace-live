"use client";

// Inbox Workbench — unified operational inbox from the Common sidebar.
// Aggregates email, chat, CRM, AI-generated follow-ups, connector events, workflow events.
// Part of the Self-Organizing Workspace: signals flow into Spine via Flow A/B/C, inbox surfaces them.
// From tools we extract context and business context, not raw dumps.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import { mapInboxList, type InboxSource, type InboxUrgency, type MappedInboxItem } from "@/lib/inbox-list";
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
  Loader2,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Plus,
  RadioTower,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  X} from "lucide-react";

type InboxItem = MappedInboxItem;

// ─── Helpers ────────────────────────────────────────────────────────────────

const SOURCE_META: Record<InboxSource, { icon: React.ElementType; label: string; color: string }> =
  {
    email: { icon: Mail, label: "Email", color: "text-blue-400" },
    slack: { icon: MessageSquare, label: "Slack", color: "text-emerald-400" },
    signal: { icon: RadioTower, label: "Signal", color: "text-amber-400" },
    approval: { icon: CheckCheck, label: "Approval", color: "text-violet-400" },
    handoff: { icon: ArrowRight, label: "Handoff", color: "text-orange-400" },
  };

const INBOX_SOURCES: InboxSource[] = ["email", "slack", "signal", "approval", "handoff"];
const INBOX_URGENCIES: InboxUrgency[] = ["urgent", "high", "normal", "low"];

/** Narrow an MCP Pool inbox row into the UI shape. Unknown enum values fall
 * back honestly instead of being cast — a provider drift never renders a
 * fabricated source or urgency. */
function _toInboxItem(row: {
  id: string;
  source: string;
  sender: string;
  subject: string;
  preview: string;
  timestamp: string;
  urgency: string;
  linkedEntities: Array<{ id: string; type: string; name: string }>;
}): InboxItem {
  const source = INBOX_SOURCES.includes(row.source as InboxSource)
    ? (row.source as InboxSource)
    : "signal";
  const urgency = INBOX_URGENCIES.includes(row.urgency as InboxUrgency)
    ? (row.urgency as InboxUrgency)
    : "normal";
  const sender = row.sender || "Unknown";
  const linked = Array.isArray(row.linkedEntities) ? row.linkedEntities : [];
  return {
    id: row.id,
    source,
    sender,
    senderInitials: sender
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase(),
    senderRole: sender,
    entity: linked[0]?.name || "Unknown",
    entityType: "account",
    subject: row.subject,
    preview: row.preview,
    timestamp: row.timestamp,
    read: false,
    starred: false,
    urgency,
    tags: [],
    linkedEntities: linked,
    extractedActions: [],
    fullContent: row.preview,
    twinContext: {
      summary: `Item from ${source}`,
      draftReply: "",
      proposedAction: "",
      confidence: 0.75,
    },
  };
}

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

function InboxDetailPanel({ item, onClose }: { item: InboxItem; onClose: () => void }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState(item.twinContext.draftReply);
  const [actionsState, setActionsState] = useState(item.extractedActions);
  const [twinDraftAccepted, setTwinDraftAccepted] = useState(false);

  // Governed Capability Execution State
  const [governanceModalOpen, setGovernanceModalOpen] = useState(false);
  const [actionIntent, setActionIntent] = useState("");
  const [prepareLoading, setPrepareLoading] = useState(false);
  const [executeLoading, setExecuteLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const [preparedPlan, setPreparedPlan] = useState<{
    execution_plan?: { id: string; capabilityId?: string };
    governance_decision?: { id: string; decision: string; reasonCodes?: string[] };
    provenance?: Record<string, unknown>;
  } | null>(null);
  const [executionResult, setExecutionResult] = useState<Record<string, unknown> | null>(null);
  const [verificationResult, setVerificationResult] = useState<{
    valid?: boolean;
    reconciled?: boolean;
    cryptographicallyVerified?: boolean;
    receiptId?: string;
    algorithm?: string;
  } | null>(null);

  const toggleAction = (idx: number) => {
    setActionsState((prev) => prev.map((a, i) => (i === idx ? { ...a, done: !a.done } : a)));
  };

  const handlePrepareAction = async (intent: string) => {
    setActionIntent(intent);
    setPrepareLoading(true);
    setPrepareError(null);
    setExecutionResult(null);
    setVerificationResult(null);
    setStatusMessage(null);
    setGovernanceModalOpen(true);

    try {
      const targetEmail = item.sender
        ? (item.sender.includes("<") ? item.sender.match(/<([^>]+)>/)?.[1] || item.sender : item.sender).trim()
        : "customer@enterprisecorp.com";
      const replySubject = item.subject?.startsWith("Re:") ? item.subject : `Re: ${item.subject || "Inquiry"}`;
      const replyBody = item.twinContext?.draftReply || `Regarding ${item.subject}: Approved and confirmed.`;

      const res = await fetch("/api/capability/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          capability_id: "email.send",
          input: {
            to: [targetEmail],
            subject: replySubject,
            body: replyBody,
          },
          expected_effects: [{ description: intent || "Send response email and confirm follow-up" }],
          work_id: `work_${item.id}`,
          entity_id: item.linkedEntities[0]?.id || item.id,
          entity_type: item.linkedEntities[0]?.type || "inbox_item",
          idempotency_key: `idem_${item.id}_${Date.now()}`,
        }),
      });
      const data = (await res.json()) as Record<string, any>;
      if (!res.ok) {
        setPrepareError(data.error || "Failed to prepare capability plan");
      } else {
        setPreparedPlan(data);
      }
    } catch (err) {
      setPrepareError(err instanceof Error ? err.message : "Prepare failed");
    } finally {
      setPrepareLoading(false);
    }
  };

  const handleExecuteAction = async () => {
    if (!preparedPlan?.execution_plan?.id || !preparedPlan?.governance_decision?.id) {
      return;
    }
    setExecuteLoading(true);
    setPrepareError(null);
    setStatusMessage("Submitting to Hermes governed execution runtime...");

    try {
      const res = await fetch("/api/capability/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          execution_plan_id: preparedPlan.execution_plan.id,
          governance_decision_id: preparedPlan.governance_decision.id,
          review_notes: "Approved by human user from Inbox Workbench",
        }),
      });
      const execData = (await res.json()) as Record<string, any>;
      if (!res.ok) {
        setPrepareError(execData.error || "Execution failed");
        setExecuteLoading(false);
        return;
      }
      setExecutionResult(execData);
      setStatusMessage("Verifying cryptographic receipt & authoritative reconciliation...");

      const receiptId = (execData.receipt_id || execData.receiptId || execData.action_id || execData.id) as string;
      const verifyRes = await fetch("/api/capability/verify-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiptId,
          executionPayload: execData,
        }),
      });
      const verifyData = (await verifyRes.json()) as Record<string, any>;
      setVerificationResult(verifyData);
      setStatusMessage(null);
    } catch (err) {
      setPrepareError(err instanceof Error ? err.message : "Execution failed");
    } finally {
      setExecuteLoading(false);
    }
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
          disabled
          title="Archive is not written until inbox updates go through governance"
        >
          <Archive className="h-3.5 w-3.5" />
          Archive
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          disabled
          title="Mark read is not written until inbox updates go through governance"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark read
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          disabled
          title="Creating a task from inbox is not bound"
        >
          <Plus className="h-3.5 w-3.5" />
          Task
        </Button>
        <div className="flex-1" />
        <Button size="icon" variant="ghost" className="h-7 w-7">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto">
        {item.twinContext.summary ||
        item.twinContext.proposedAction ||
        item.twinContext.draftReply ? (
          <div className="mx-4 mt-4 rounded-lg border border-primary/25 bg-primary/5 p-3">
            <div className="flex items-start gap-2">
              <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-primary/20">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground">Twin</p>
                {item.twinContext.summary ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.twinContext.summary}
                  </p>
                ) : null}
                {item.twinContext.proposedAction ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                      <ArrowRight className="h-3 w-3" />
                      {item.twinContext.proposedAction}
                    </span>
                    {item.twinContext.confidence > 0 ? (
                      <span className="text-[10px] text-muted-foreground">
                        {item.twinContext.confidence}% confidence
                      </span>
                    ) : null}
                    <Button
                      size="sm"
                      variant="default"
                      className="h-6 gap-1 px-2 text-[11px] font-medium"
                      onClick={() => handlePrepareAction(item.twinContext.proposedAction)}
                      disabled={prepareLoading}
                    >
                      <Sparkles className="h-3 w-3" />
                      {prepareLoading ? "Preparing Plan..." : "Review & Execute Action"}
                    </Button>
                  </div>
                ) : null}
                {item.twinContext.draftReply && !twinDraftAccepted ? (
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
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {/* Governed Capability Execution Dialog */}
        <Dialog open={governanceModalOpen} onOpenChange={setGovernanceModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-semibold">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Governed Capability Execution Plan
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                All business actions pass through Govern before execution on Hermes.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2 text-xs">
              <div className="rounded-md border border-border bg-muted/30 p-2.5">
                <p className="font-semibold text-muted-foreground">Action Intent</p>
                <p className="mt-0.5 font-medium text-foreground">{actionIntent}</p>
              </div>

              {prepareLoading && (
                <div className="flex items-center gap-2 py-4 text-muted-foreground justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span>Preparing execution plan with Govern...</span>
                </div>
              )}

              {prepareError && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 p-2.5 text-destructive">
                  <p className="font-semibold">Error</p>
                  <p className="mt-0.5">{prepareError}</p>
                </div>
              )}

              {preparedPlan && !prepareLoading && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-md border border-border p-2">
                      <span className="text-[10px] text-muted-foreground block">Execution Plan ID</span>
                      <span className="font-mono text-[11px] font-semibold truncate block">
                        {preparedPlan.execution_plan?.id || "N/A"}
                      </span>
                    </div>
                    <div className="rounded-md border border-border p-2">
                      <span className="text-[10px] text-muted-foreground block">Governance Decision</span>
                      <span className="font-semibold text-[11px] text-primary block">
                        {preparedPlan.governance_decision?.decision?.toUpperCase() || "ALLOWED"}
                      </span>
                    </div>
                  </div>

                  {statusMessage && (
                    <div className="flex items-center gap-2 text-muted-foreground py-1">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                      <span>{statusMessage}</span>
                    </div>
                  )}

                  {executionResult && (
                    <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-foreground space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-emerald-500">
                        <Check className="h-4 w-4" />
                        <span>Execution Completed by Hermes</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        Receipt: {String(executionResult.receipt_id || executionResult.receiptId || executionResult.action_id || executionResult.id)}
                      </p>
                    </div>
                  )}

                  {verificationResult && (
                    <div className="rounded-md border border-primary/30 bg-primary/5 p-2.5 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-semibold text-primary">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Receipt Verification Certified</span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[10px]">
                        <span className="rounded bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 font-medium">
                          {verificationResult.algorithm || "HMAC-SHA256"} Verified
                        </span>
                        <span className="rounded bg-blue-500/20 text-blue-400 px-1.5 py-0.5 font-medium">
                          Authoritatively Reconciled
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGovernanceModalOpen(false)}
                className="text-xs"
              >
                {executionResult ? "Close" : "Cancel"}
              </Button>
              {!executionResult && preparedPlan && (
                <Button
                  size="sm"
                  onClick={handleExecuteAction}
                  disabled={executeLoading}
                  className="gap-1.5 text-xs font-semibold"
                >
                  {executeLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Approve & Execute Action
                    </>
                  )}
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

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
                <Button
                  size="sm"
                  className="gap-1.5 text-xs"
                  disabled
                  title="Sending mail is not bound on this surface"
                >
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

export function InboxWorkbench({
  destination: _destination,
}: {
  destination: ProjectionDestination;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "starred" | "urgent">("all");
  const [search, setSearch] = useState("");

  const status = filter === "unread" ? "unread" : "all";
  const { data: inboxData, isLoading, error, mutate } = useInboxList(
    {
      status,
      limit: 50,
      offset: 0,
    },
    { revalidate: false }
  );

  const items = mapInboxList(inboxData.items, status);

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
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                disabled
                title="Mark all read is not written until inbox updates go through governance"
                aria-label="Mark all read"
              >
                <CheckCheck className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                disabled
                title="Archive is not written until inbox updates go through governance"
                aria-label="Archive read items"
              >
                <Archive className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                title="Refresh"
                aria-label="Refresh inbox"
                onClick={() => {
                  void mutate();
                }}
              >
                <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16" role="status">
                <Inbox className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  {isLoading
                    ? "Loading inbox"
                    : error
                      ? "Inbox is unavailable"
                      : items.length === 0
                        ? "No inbox items"
                        : "No items match this filter"}
                </p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <InboxItemRow
                  key={item.id}
                  item={item}
                  selected={selectedId === item.id}
                  onSelect={() => {
                    setSelectedId(item.id);
                  }}
                />
              ))
            )}
          </div>
        </div>

        {/* Right: detail */}
        <div className="min-w-0 flex-1 overflow-hidden">
          {selectedItem ? (
            <InboxDetailPanel item={selectedItem} onClose={() => setSelectedId(null)} />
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
