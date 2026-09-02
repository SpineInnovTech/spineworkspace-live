"use client";

import { useState, useRef, useEffect } from "react";
import {
  Bot,
  Sparkles,
  Loader2,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
} from "lucide-react";

interface TwinPanelProps {
  discovery: any;
}

interface TwinMessage {
  id: string;
  role: "user" | "twin" | "system";
  content: string;
  timestamp: string;
  kind?: "observed" | "proposed" | "assembled" | "approved" | "context";
  actions?: TwinAction[];
  confidence?: number;
  evidence?: string[];
}

interface TwinAction {
  id: string;
  label: string;
  capability: string;
  approval: "none" | "policy" | "human";
  risk: "low" | "medium" | "high";
}

const initialMessages: TwinMessage[] = [
  {
    id: "m1",
    role: "twin",
    content:
      "Good morning. Your Spine is healthy and synced. I've assembled context for the Acme Corp renewal — quote signed, billing history current, account notes fresh. The renewal summary draft is ready for your review (awaiting approval).",
    timestamp: "2m ago",
    kind: "assembled",
    confidence: 0.92,
    evidence: ["Signed quote (DocuSign)", "Billing history (Stripe)", "Account notes (Workbench)"],
    actions: [
      {
        id: "a1",
        label: "Review renewal draft",
        capability: "draft.renewal.email",
        approval: "human",
        risk: "medium",
      },
      {
        id: "a2",
        label: "Update opportunity stage",
        capability: "update.opportunity.stage",
        approval: "policy",
        risk: "low",
      },
      {
        id: "a3",
        label: "Summarize account",
        capability: "summarize.account",
        approval: "none",
        risk: "low",
      },
    ],
  },
  {
    id: "m2",
    role: "twin",
    content:
      "Signal detected: New stakeholder (VP Engineering) added to Globex deal in Salesforce. This shifts the buying committee — want me to research their background and suggest a tailored approach?",
    timestamp: "15m ago",
    kind: "proposed",
    confidence: 0.78,
    evidence: ["Salesforce opportunity update"],
    actions: [
      {
        id: "a4",
        label: "Research stakeholder",
        capability: "research.contact",
        approval: "none",
        risk: "low",
      },
      {
        id: "a5",
        label: "Draft intro email",
        capability: "draft.outreach.email",
        approval: "human",
        risk: "medium",
      },
    ],
  },
  {
    id: "m3",
    role: "system",
    content:
      "Sync complete: Salesforce → Spine (247 records, 3 conflicts resolved). Next sync in 5 minutes.",
    timestamp: "26m ago",
    kind: "observed",
  },
];

export function TwinPanel({ discovery }: TwinPanelProps) {
  const [messages, setMessages] = useState<TwinMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [expandedAction, setExpandedAction] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMessage: TwinMessage = {
      id: `m${Date.now()}`,
      role: "user",
      content: input,
      timestamp: "now",
    };

    setMessages((prev) => [...prev, userMessage]);
    const userQuery = input;
    setInput("");
    setIsProcessing(true);

    // Simulate Twin processing
    setTimeout(() => {
      const response = generateTwinResponse(userQuery);
      setMessages((prev) => [...prev, response]);
      setIsProcessing(false);
    }, 1500);
  };

  // Mock Twin response generator
  function generateTwinResponse(query: string): TwinMessage {
    const lower = query.toLowerCase();
    if (lower.includes("acme") || lower.includes("renewal")) {
      return {
        id: `m${Date.now()}`,
        role: "twin",
        content:
          "The Acme renewal summary is drafted and ready. Key points: signed quote ($247K ARR), 14 days to renewal date, no open risks. Shall I send for approval?",
        timestamp: "now",
        kind: "proposed",
        confidence: 0.89,
        evidence: ["Signed quote (DocuSign)", "Billing history (Stripe)"],
        actions: [
          {
            id: `a${Date.now()}`,
            label: "Send renewal summary",
            capability: "send.renewal.email",
            approval: "human",
            risk: "medium",
          },
        ],
      };
    }
    if (lower.includes("globex") || lower.includes("stakeholder")) {
      return {
        id: `m${Date.now()}`,
        role: "twin",
        content:
          "Found the new VP Engineering at Globex — Sarah Chen, previously at Databricks. Technical buyer, values integration depth. I can draft a technical deep-dive email or research her public talks.",
        timestamp: "now",
        kind: "proposed",
        confidence: 0.82,
        evidence: ["LinkedIn profile", "Salesforce contact record"],
        actions: [
          {
            id: `a${Date.now()}`,
            label: "Draft technical email",
            capability: "draft.technical.email",
            approval: "human",
            risk: "medium",
          },
          {
            id: `a${Date.now()}`,
            label: "Research public talks",
            capability: "research.public.content",
            approval: "none",
            risk: "low",
          },
        ],
      };
    }
    return {
      id: `m${Date.now()}`,
      role: "twin",
      content: `I've noted your question: "${query}". Let me assemble the relevant context from your Spine and get back with a proposal.`,
      timestamp: "now",
      kind: "assembled",
      confidence: 0.75,
      evidence: ["Workbench context", "Connected tools"],
    };
  }

  const handleActionClick = (action: TwinAction) => {
    if (expandedAction === action.id) {
      setExpandedAction(null);
    } else {
      setExpandedAction(action.id);
    }
  };

  const handleApprove = (action: TwinAction) => {
    // In production, this would call the governance API
    setMessages((prev) =>
      prev.map((m) =>
        m.actions?.some((a) => a.id === action.id)
          ? { ...m, content: `${m.content}\n\n✅ **Approved:** ${action.label} — executing…` }
          : m
      )
    );
    setExpandedAction(null);
  };

  return (
    <aside className="hidden w-80 shrink-0 flex-col border-l border-border bg-card md:flex">
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-md bg-primary/10">
            <Bot className="size-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Your Twin</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              Silent partner • Contextual
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 font-mono text-[10px] text-success">
          <span className="size-1.5 rounded-full bg-success animate-pulse" aria-hidden />
          Live
        </span>
      </div>

      {/* Messages */}
      <div className="flex flex-1 flex-col overflow-y-auto p-3 space-y-4">
        {messages.map((message) => (
          <TwinMessageComponent
            key={message.id}
            message={message}
            expandedAction={expandedAction}
            onActionClick={handleActionClick}
            onApprove={handleApprove}
          />
        ))}

        {isProcessing && (
          <div className="flex items-start gap-3">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Loader2 className="size-4 text-primary animate-spin" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2 rounded-lg bg-accent/50 px-3 py-2">
                <Loader2 className="size-4 text-primary animate-spin" />
                <span className="text-sm text-muted-foreground">Twin is thinking…</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-border p-3">
        <div className="relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your Twin…"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-1 focus:ring-primary/20 resize-none"
            rows={2}
            disabled={isProcessing}
            aria-label="Ask your Twin"
          />
          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="absolute bottom-2 right-2 rounded-md bg-primary/10 p-1.5 text-primary hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Send"
          >
            <Sparkles className="size-4" />
          </button>
        </div>
        <p className="mt-1.5 font-mono text-[10px] text-muted-foreground text-center">
          ⌘Enter to send • Twin proposes, you approve
        </p>
      </form>
    </aside>
  );
}

function TwinMessageComponent({
  message,
  expandedAction,
  onActionClick,
  onApprove,
}: {
  message: TwinMessage;
  expandedAction: string | null;
  onActionClick: (action: TwinAction) => void;
  onApprove: (action: TwinAction) => void;
}) {
  const iconMap = {
    observed: { icon: MessageSquare, color: "text-muted-foreground bg-muted" },
    proposed: { icon: Sparkles, color: "text-primary bg-primary/10" },
    assembled: { icon: CheckCircle2, color: "text-success bg-success/10" },
    approved: { icon: CheckCircle2, color: "text-success bg-success/10" },
    context: { icon: Bot, color: "text-primary bg-primary/10" },
  };

  const { icon: Icon, color } = iconMap[message.kind || "context"];

  return (
    <div className="flex items-start gap-3">
      <div
        className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${color}`}
      >
        <Icon className="size-3.5" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm capitalize">{message.role}</span>
            {message.confidence !== undefined && (
              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                {Math.round(message.confidence * 100)}% confidence
              </span>
            )}
          </div>
          <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
            {message.timestamp}
          </span>
        </div>

        <p className="text-sm text-foreground whitespace-pre-wrap">{message.content}</p>

        {message.evidence && message.evidence.length > 0 && (
          <details className="group">
            <summary className="flex items-center gap-1.5 cursor-pointer text-xs text-muted-foreground hover:text-foreground">
              <ChevronDown className="size-3 transition-transform group-open:rotate-180" />
              <span>Evidence ({message.evidence.length})</span>
            </summary>
            <ul className="mt-1 ml-7 space-y-0.5">
              {message.evidence.map((e, i) => (
                <li key={i} className="font-mono text-[10px] text-muted-foreground">
                  • {e}
                </li>
              ))}
            </ul>
          </details>
        )}

        {message.actions && message.actions.length > 0 && (
          <div className="space-y-1.5">
            {message.actions.map((action) => (
              <TwinActionCard
                key={action.id}
                action={action}
                isExpanded={expandedAction === action.id}
                onClick={() => onActionClick(action)}
                onApprove={() => onApprove(action)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TwinActionCard({
  action,
  isExpanded,
  onClick,
  onApprove,
}: {
  action: TwinAction;
  isExpanded: boolean;
  onClick: () => void;
  onApprove: () => void;
}) {
  const riskColors = {
    low: "text-success bg-success/10",
    medium: "text-primary bg-primary/10",
    high: "text-destructive bg-destructive/10",
  };

  const approvalLabels = {
    none: "Auto",
    policy: "Policy",
    human: "Human",
  };

  return (
    <div className="group rounded-lg border border-border bg-card/50 overflow-hidden">
      <button
        onClick={onClick}
        className="flex w-full items-center justify-between gap-2 p-2.5 text-left hover:bg-accent/40 transition-colors"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="text-sm font-medium text-foreground truncate">{action.label}</span>
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[9px] ${riskColors[action.risk]}`}
          >
            {action.risk}
          </span>
          <span className="shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground bg-muted">
            {approvalLabels[action.approval]}
          </span>
        </div>
        <span className="text-muted-foreground">{isExpanded ? "▲" : "▼"}</span>
      </button>

      {isExpanded && (
        <div className="border-t border-border p-3 bg-background/50">
          <div className="flex items-center gap-2 font-mono text-[10px] text-muted-foreground mb-2">
            <span>Capability:</span>
            <code className="px-1.5 py-0.5 rounded bg-border">{action.capability}</code>
            <span>• Approval:</span>
            <code className="px-1.5 py-0.5 rounded bg-border">{action.approval}</code>
          </div>
          {action.approval === "human" && (
            <button
              onClick={onApprove}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <CheckCircle2 className="size-3.5" />
              Approve & Execute
            </button>
          )}
        </div>
      )}
    </div>
  );
}
