"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Bot, Loader2, MessageSquare, Send, X, ClipboardCheck, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { twinRuntime, type TwinSignal } from "@/lib/twin-runtime";

export type TwinMode = "ask" | "assign" | "check";

interface TwinPanelProps {
  mode: TwinMode;
  onClose: () => void;
  entityType?: string;
  entityId?: string;
  entityName?: string;
  domain?: string;
}

export function TwinPanel({
  mode: initialMode,
  onClose,
  entityType,
  entityId,
  entityName,
  domain,
}: TwinPanelProps) {
  const [mode, setMode] = useState<TwinMode>(initialMode);
  const [askInput, setAskInput] = useState("");
  const [askReply, setAskReply] = useState("");
  const [askLoading, setAskLoading] = useState(false);
  const [assignTitle, setAssignTitle] = useState("");
  const [assignSummary, setAssignSummary] = useState("");
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignResult, setAssignResult] = useState<{ proposalId: string } | null>(null);
  const [pending, setPending] = useState<TwinSignal[]>([]);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    setPending(twinRuntime.getPending());
  }, [mode]);

  const contextHint = useMemo(() => {
    if (entityName && entityType) {
      return `${entityType} · ${entityName}`;
    }
    if (entityType) return entityType;
    return domain || "workspace";
  }, [entityName, entityType, domain]);

  const handleAsk = async () => {
    if (!askInput.trim()) return;
    setAskLoading(true);
    setAskReply("");
    try {
      const result = await twinRuntime.query({
        userId: "current",
        tenantId: "current",
        sessionId: undefined as unknown as string,
        message: askInput.trim(),
        entityType,
        entityId,
        domain,
      });
      setAskReply(result.reply ?? "No response");
    } catch {
      setAskReply("Twin is not reachable right now. Try again in a moment.");
    } finally {
      setAskLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!assignTitle.trim() || !assignSummary.trim()) return;
    setAssignLoading(true);
    try {
      const result = await twinRuntime.delegate({
        userId: "current",
        tenantId: "current",
        sessionId: undefined as unknown as string,
        title: assignTitle.trim(),
        summary: assignSummary.trim(),
        entityType,
        entityId,
        domain,
      });
      setAssignResult(result);
    } catch {
      setAssignResult({ proposalId: "local" });
    } finally {
      setAssignLoading(false);
    }
  };

  const handleReview = async (signal: TwinSignal, approved: boolean) => {
    setReviewing(true);
    try {
      await twinRuntime.review({
        userId: "current",
        tenantId: "current",
        sessionId: undefined as unknown as string,
        proposalId: signal.id,
        approved,
        feedback: approved ? "approved" : "dismissed",
      });
    } finally {
      setReviewing(false);
      setPending((prev) => prev.filter((s) => s.id !== signal.id));
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-[380px] bg-background border-l border-border shadow-2xl z-[1000] flex flex-col">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--iw-success)] to-[var(--iw-primary)] flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold">Twin</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
              {contextHint}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close Twin panel">
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Mode tabs */}
      <div className="flex border-b border-border shrink-0">
        <ModeTab
          active={mode === "ask"}
          onClick={() => setMode("ask")}
          icon={<MessageSquare className="w-3.5 h-3.5" />}
          label="Ask"
        />
        <ModeTab
          active={mode === "assign"}
          onClick={() => setMode("assign")}
          icon={<ListChecks className="w-3.5 h-3.5" />}
          label="Assign"
        />
        <ModeTab
          active={mode === "check"}
          onClick={() => setMode("check")}
          icon={<ClipboardCheck className="w-3.5 h-3.5" />}
          label="Check"
          badge={pending.length}
        />
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {mode === "ask" && (
          <div className="space-y-4">
            {askReply ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm whitespace-pre-wrap">
                  {askReply}
                </div>
                <Button variant="outline" size="sm" onClick={() => setAskReply("")}>
                  New question
                </Button>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                Ask your Twin a single question about this context.
              </div>
            )}
            <div className="flex items-end gap-2">
              <Input
                placeholder="Ask about this context…"
                value={askInput}
                onChange={(e) => setAskInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                disabled={askLoading || Boolean(askReply)}
              />
              <Button size="icon" onClick={handleAsk} disabled={askLoading || Boolean(askReply)}>
                {askLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        )}

        {mode === "assign" && (
          <div className="space-y-4">
            {assignResult ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                  Proposal created: <code>{assignResult.proposalId}</code>
                </div>
                <Button variant="outline" size="sm" onClick={() => setAssignResult(null)}>
                  Create another
                </Button>
              </div>
            ) : (
              <>
                <div className="text-sm text-muted-foreground">
                  Assign your Twin a task. It will stage a proposal for your review.
                </div>
                <Input
                  placeholder="Title"
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                />
                <textarea
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-h-[120px]"
                  placeholder="What should the Twin do?"
                  value={assignSummary}
                  onChange={(e) => setAssignSummary(e.target.value)}
                />
                <Button className="w-full" onClick={handleAssign} disabled={assignLoading}>
                  {assignLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Stage proposal
                </Button>
              </>
            )}
          </div>
        )}

        {mode === "check" && (
          <div className="space-y-3">
            {pending.length === 0 && (
              <div className="text-sm text-muted-foreground text-center py-8">
                No Twin proposals waiting.
              </div>
            )}
            {pending.map((signal) => (
              <div
                key={signal.id}
                className="rounded-lg border border-border bg-card p-3 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Badge
                    variant={signal.priority === "p1" ? "destructive" : "secondary"}
                    className="text-[10px]"
                  >
                    {signal.priority}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {(signal.confidence * 100).toFixed(0)}% confidence
                  </span>
                </div>
                <div className="text-sm font-medium">{signal.title}</div>
                {signal.body && <div className="text-xs text-muted-foreground">{signal.body}</div>}
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    className="h-7 text-xs"
                    disabled={reviewing}
                    onClick={() => handleReview(signal, true)}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    disabled={reviewing}
                    onClick={() => handleReview(signal, false)}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors ${
        active
          ? "text-primary border-b-2 border-primary bg-primary/5"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
      }`}
    >
      {icon}
      {label}
      {badge ? (
        <span className="ml-1 px-1.5 py-0.5 rounded-full bg-destructive text-destructive-foreground text-[9px]">
          {badge}
        </span>
      ) : null}
    </button>
  );
}
