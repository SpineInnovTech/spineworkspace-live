"use client";

import * as React from "react";
import {
  AlertTriangle,
  Bot,
  BrainCog,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  FileText,
  Lightbulb,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Workflow,
  X,
  Zap,
  ShieldAlert,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace, type ContextSuggestion } from "@/components/iw/state/workspace-store";
import { cn } from "@/lib/utils";

type TwinMessage = {
  id: string;
  role: "user" | "twin";
  content: string;
  timestamp: number;
  action?: { title: string; description: string; status: string };
};

type TwinPanelProps = {
  open: boolean;
  onClose: () => void;
  contextLabel?: string;
};

const TONE_STYLES = {
  risk: {
    icon: AlertTriangle,
    className: "border-destructive/30 bg-destructive/5 text-destructive",
    badge: "border-destructive/40 text-destructive bg-destructive/10",
  },
  action: {
    icon: Zap,
    className: "border-primary/30 bg-primary/5 text-primary",
    badge: "border-primary/40 text-primary bg-primary/10",
  },
  insight: {
    icon: Lightbulb,
    className: "border-amber-500/30 bg-amber-500/5 text-amber-600",
    badge: "border-amber-500/40 text-amber-600 bg-amber-500/10",
  },
} as const;

const DEFAULT_WELCOME =
  "I am ready. Click any record, open a document, or select a view to give me context. I will automatically assemble evidence and propose governed actions.";

function SuggestionCard({
  suggestion,
  onApply,
}: {
  suggestion: ContextSuggestion;
  onApply: () => void;
}) {
  const styles = TONE_STYLES[suggestion.tone];
  const Icon = styles.icon;

  return (
    <div
      className={cn(
        "rounded-lg border p-3 flex flex-col gap-2.5 transition-all hover:bg-muted/50 shadow-sm",
        styles.className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold tracking-tight leading-none text-foreground">
            {suggestion.title}
          </span>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "text-[9px] uppercase tracking-widest px-1.5 py-0.5 font-bold",
            styles.badge
          )}
        >
          {suggestion.tone}
        </Badge>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{suggestion.detail}</p>
      <div className="flex items-center justify-between gap-2 mt-1">
        <span className="text-[10px] text-muted-foreground truncate uppercase tracking-wide font-medium">
          {suggestion.entityName} · {suggestion.source}
        </span>
        {suggestion.capability ? (
          <Button
            size="sm"
            className="h-7 px-3 text-[10px] gap-1.5 uppercase font-bold tracking-wider rounded-full"
            onClick={onApply}
          >
            Approve
            <ChevronRight className="size-3" aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function ChatMessage({ message }: { message: TwinMessage }) {
  const isTwin = message.role === "twin";
  return (
    <div className={cn("flex flex-col gap-2", isTwin ? "items-start" : "items-end")}>
      <div className="flex items-center gap-2 px-1">
        {isTwin ? (
          <>
            <Bot className="size-3.5 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Twin Co-worker
            </span>
          </>
        ) : (
          <>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              You
            </span>
            <UserIcon className="size-3.5 text-muted-foreground" />
          </>
        )}
      </div>
      <div
        className={cn(
          "max-w-[90%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm",
          isTwin
            ? "bg-muted/50 border text-foreground rounded-tl-sm"
            : "bg-primary text-primary-foreground rounded-tr-sm"
        )}
      >
        {message.content}
      </div>
      {message.action && (
        <div className="w-full max-w-[90%] p-3 mt-1 border border-primary/20 rounded-lg bg-primary/5 flex flex-col gap-1.5 shadow-sm">
          <div className="flex items-center gap-2 font-semibold text-xs text-primary tracking-tight">
            <Sparkles className="h-3.5 w-3.5" />
            {message.action.title}
          </div>
          <div className="text-[11px] text-muted-foreground leading-relaxed">
            {message.action.description}
          </div>
          <div className="mt-1 pt-2 border-t border-primary/10 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
            <span className="text-amber-600 flex items-center gap-1.5">
              <Workflow className="h-3 w-3" />
              {message.action.status}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function UserIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function SectionTitle({
  icon: Icon,
  label,
  badge,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  badge?: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-primary" aria-hidden="true" />
        <span className="text-xs font-bold uppercase tracking-widest text-foreground">{label}</span>
      </div>
      {badge && (
        <Badge
          variant="secondary"
          className="text-[9px] px-1.5 py-0 font-bold uppercase tracking-wider"
        >
          {badge}
        </Badge>
      )}
    </div>
  );
}

export function TwinPanel({ open, onClose, contextLabel }: TwinPanelProps) {
  const {
    openEntity,
    activeContext,
    activeEntities,
    activeArticles,
    activeLinkedRecords,
    activeTimeline,
    activeSuggestions,
    pendingSuggestions,
    currentProjectionId,
    sendCommand,
  } = useWorkspace();
  const [messages, setMessages] = React.useState<TwinMessage[]>([
    {
      id: "welcome",
      role: "twin",
      content: DEFAULT_WELCOME,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = React.useState("");
  const [isThinking, setIsThinking] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const suggestions =
    activeSuggestions.length > 0 ? activeSuggestions : pendingSuggestions.slice(0, 3);
  const preparedPages = activeArticles.slice(0, 3);
  const linkedRecords = activeLinkedRecords.slice(0, 6);
  const recentActivity = activeTimeline.slice(0, 5);
  const currentLabel =
    openEntity?.name ?? activeContext.label ?? contextLabel ?? "Global Workspace";
  const currentDescription =
    openEntity?.subtitle ??
    activeContext.description ??
    "Awaiting concrete context to assemble evidence and propose governed actions.";

  const quickActions =
    suggestions.length > 0
      ? [
          `What should I do next for ${suggestions[0].entityName}?`,
          `Show me the evidence behind ${suggestions[0].title.toLowerCase()}.`,
          `Draft a mitigation plan based on this risk.`,
        ]
      : [
          "Summarize the current workspace focus.",
          "Which views need attention right now?",
          "What narrative page should I update next?",
        ];

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isThinking) return;

    const userMsg: TwinMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    void sendCommand({
      commandType: "twin.chat.query",
      projectionId: currentProjectionId,
      payload: {
        prompt: userMsg.content,
        contextKind: activeContext.kind,
        contextId: activeContext.id,
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 800));

    // Determine if it's a mutation request
    let actionPayload;
    if (
      input.toLowerCase().includes("draft") ||
      input.toLowerCase().includes("create") ||
      input.toLowerCase().includes("promote")
    ) {
      actionPayload = {
        title: input.toLowerCase().includes("promote")
          ? "Promote to Spine Memory"
          : "Draft New Document",
        description: `Target: ${currentLabel}. Requesting governance review before mutating the Fortress Spine.`,
        status: "Pending Governance Approval",
      };
    }

    const summary =
      suggestions[0]?.detail ??
      `I have analyzed ${currentLabel}. I can reference ${activeEntities.length || 0} records and ${preparedPages.length || 0} linked pages from the Spine Cache without a manual search step.`;

    const twinMsg: TwinMessage = {
      id: `twin-${Date.now()}`,
      role: "twin",
      content: summary,
      timestamp: Date.now(),
      action: actionPayload,
    };

    setMessages((prev) => [...prev, twinMsg]);
    setIsThinking(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      sendMessage();
    }
  };

  if (!open) return null;

  return (
    <aside
      className="flex h-full w-[380px] shrink-0 flex-col border-l bg-background shadow-2xl shadow-black/5"
      aria-label="Twin Panel"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-card/50 px-5 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 shadow-inner">
            <BrainCog className="size-5 text-primary" aria-hidden="true" />
            <span className="absolute -right-1 -top-1 flex size-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight leading-none text-foreground">
              Your Twin
            </span>
            <span className="mt-1.5 text-[9px] text-primary uppercase tracking-[0.2em] font-black">
              AI Co-worker
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 rounded-full hover:bg-muted"
          onClick={onClose}
          aria-label="Close Twin panel"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="shrink-0 border-b bg-muted/20 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CircleDot className="size-3.5 text-primary" aria-hidden="true" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Focus:
          </span>
          <span className="text-xs font-semibold text-foreground truncate max-w-[150px]">
            {currentLabel}
          </span>
        </div>
        <Badge
          variant="outline"
          className="text-[9px] uppercase tracking-wider font-bold bg-background shadow-sm"
        >
          Cache Synced
        </Badge>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef as React.Ref<HTMLDivElement>}>
        <div className="flex flex-col gap-6 p-5">
          {/* Twin Suggestions (The highest priority items) */}
          {suggestions.length > 0 && (
            <section className="animate-in slide-in-from-bottom-2 fade-in duration-300">
              <SectionTitle
                icon={Sparkles}
                label="Proposals"
                badge={suggestions.length.toString()}
              />
              <div className="flex flex-col gap-3">
                {suggestions.map((suggestion) => (
                  <SuggestionCard
                    key={suggestion.id}
                    suggestion={suggestion}
                    onApply={() => {
                      void sendCommand({
                        commandType: "twin.suggestion.approve",
                        projectionId: `entity.${suggestion.entityId}`,
                        target: { entityType: "entity", entityId: suggestion.entityId },
                        payload: {
                          suggestionId: suggestion.id,
                          capability: suggestion.capability ?? null,
                        },
                      });
                      setMessages((prev) => [
                        ...prev,
                        {
                          id: `twin-apply-${Date.now()}`,
                          role: "twin",
                          content: `Execution Approved: "${suggestion.title}". I've dispatched this action via the orchestrator.`,
                          timestamp: Date.now(),
                          action: {
                            title: suggestion.title,
                            description: "Governed capability execution triggered.",
                            status: "Executing in background",
                          },
                        },
                      ]);
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Context Scope */}
          <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <SectionTitle icon={BrainCog} label="Context Scope" />
            <p className="text-xs leading-relaxed text-muted-foreground mb-3">
              {currentDescription}
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider">
                {activeEntities.length} Records
              </Badge>
              <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider">
                {preparedPages.length} Pages
              </Badge>
            </div>
          </section>

          {/* Evidence / Activity (Collapsed into one slick view) */}
          {(linkedRecords.length > 0 || recentActivity.length > 0) && (
            <section>
              <SectionTitle icon={FileText} label="Corroborating Evidence" />
              <div className="flex flex-col gap-2">
                {preparedPages.map((page) => (
                  <div
                    key={page.id}
                    className="rounded-lg border bg-muted/10 p-3 flex items-start justify-between gap-2 hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold tracking-tight">{page.title}</span>
                      <span className="text-[11px] text-muted-foreground line-clamp-1">
                        {page.summary}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-[9px] uppercase tracking-wider">
                      {page.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </section>
          )}

          <Separator className="my-2" />

          {/* Chat Interface */}
          <section>
            <SectionTitle icon={MessageSquare} label="Delegate Work" />
            <div className="flex flex-col gap-5">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isThinking ? (
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
                    <Loader2 className="size-4 text-primary animate-spin" aria-hidden="true" />
                  </div>
                  <div className="flex gap-1.5 rounded-2xl bg-muted/50 border px-4 py-3">
                    {[0, 1, 2].map((item) => (
                      <span
                        key={item}
                        className="size-1.5 rounded-full bg-primary/60 animate-pulse"
                        style={{ animationDelay: `${item * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          <section className="pb-4">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Quick Directives
            </p>
            <div className="flex flex-col gap-2">
              {quickActions.map((action) => (
                <button
                  key={action}
                  onClick={() => {
                    setInput(action);
                    textareaRef.current?.focus();
                  }}
                  className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2.5 text-left text-xs font-medium text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground hover:bg-primary/5 hover:shadow-sm"
                >
                  <ChevronRight className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  {action}
                </button>
              ))}
            </div>
          </section>
        </div>
      </ScrollArea>

      <div className="shrink-0 border-t bg-background p-4">
        <div className="relative group">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Assign work or ask for analysis..."
            rows={2}
            className="resize-none pr-12 text-sm bg-muted/30 border-muted-foreground/20 focus-visible:ring-primary focus-visible:bg-background transition-colors"
            aria-label="Delegate work to Twin"
          />
          <Button
            size="icon"
            className="absolute bottom-2 right-2 size-8 rounded-md transition-transform active:scale-95 disabled:opacity-30"
            onClick={sendMessage}
            disabled={!input.trim() || isThinking}
            aria-label="Send directive"
          >
            <Send className="size-4 ml-0.5" aria-hidden="true" />
          </Button>
        </div>
        <div className="mt-3 flex items-center justify-center gap-1.5">
          <ShieldAlert className="size-3 text-muted-foreground" aria-hidden="true" />
          <span className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground">
            Mutations require governance approval
          </span>
        </div>
      </div>
    </aside>
  );
}
