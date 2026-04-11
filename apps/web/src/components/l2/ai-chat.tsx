import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Send,
  Bot,
  User,
  Sparkles,
  Zap,
  Building2,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Clock,
  ChevronRight,
  FileText,
  Target,
  Database,
  BarChart3,
  CheckCircle2,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useSpine } from "./spine/spine-client";
import { type CTXEnum } from "./spine/types";
import { cognitive } from "@/lib/api-client";

// ─── Types ──────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  sources?: { tool: string; entity: string }[];
  /** Entity context that was loaded for this response */
  entityContext?: { name: string; type: string } | null;
  /** Whether this message is still being streamed */
  streaming?: boolean;
}

// ─── Suggested Prompts ──────────────────────────────────────────────────────

const SUGGESTED_PROMPTS = [
  {
    icon: Building2,
    text: "Which accounts are at risk of churning this quarter?",
    category: "Accounts",
  },
  { icon: TrendingUp, text: "Show me our expansion pipeline and signals", category: "Growth" },
  {
    icon: AlertTriangle,
    text: "What critical incidents need attention today?",
    category: "Alerts",
  },
  { icon: BarChart3, text: "How are we tracking against our quarterly goals?", category: "Goals" },
  { icon: Target, text: "Which team members are overloaded right now?", category: "Team" },
  { icon: Database, text: "Summarize the data health across all integrations", category: "Data" },
];

// ─── AI Chat Component ──────────────────────────────────────────────────────

export function AIChat({ activeCtx }: { activeCtx: CTXEnum }) {
  const spine = useSpine();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Build conversation history for the Twin (excludes the current message)
  const getHistory = useCallback((): Array<{ role: "user" | "assistant"; content: string }> => {
    return messages.filter((m) => !m.streaming).map((m) => ({ role: m.role, content: m.content }));
  }, [messages]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim() || isTyping) return;

      // Cancel any in-flight request
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const userMsg: ChatMessage = {
        id: `u${Date.now()}`,
        role: "user",
        content: text,
        timestamp: new Date(),
      };

      // Create a placeholder assistant message for streaming
      const assistantId = `a${Date.now()}`;

      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          timestamp: new Date(),
          streaming: true,
        },
      ]);
      setInput("");
      setIsTyping(true);
      setStatusMessage("Connecting to Twin...");

      const history = getHistory();

      cognitive.twinChat(
        {
          message: text,
          history,
          // entity_id can be passed here when scoped to a specific entity
        },
        {
          onChunk: (data) => {
            if (data.type === "status") {
              setStatusMessage(data.message || "");
            } else if (data.type === "context") {
              // Entity context loaded — could display in UI
              if (data.entity) {
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, entityContext: data.entity } : m))
                );
              }
            } else if (data.type === "twin_chunk") {
              // Append streamed content to the assistant message
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: m.content + (data.content || "") } : m
                )
              );
              setStatusMessage("");
            } else if (data.type === "twin_complete") {
              // Mark message as complete, attach entity context
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        streaming: false,
                        entityContext: data.entity || m.entityContext,
                      }
                    : m
                )
              );
            } else if (data.type === "done") {
              setIsTyping(false);
              setStatusMessage("");
              // Ensure streaming flag is cleared
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m))
              );
            } else if (data.type === "error") {
              setIsTyping(false);
              setStatusMessage("");
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        content:
                          m.content || `Something went wrong: ${data.message || "Unknown error"}`,
                        streaming: false,
                      }
                    : m
                )
              );
            }
          },
          onDone: () => {
            setIsTyping(false);
            setStatusMessage("");
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m))
            );
          },
          onError: (err) => {
            setIsTyping(false);
            setStatusMessage("");
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      content:
                        m.content ||
                        `Twin unavailable: ${err.message}. Check your API configuration.`,
                      streaming: false,
                    }
                  : m
              )
            );
          },
        },
        controller.signal
      );
    },
    [isTyping, getHistory]
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3F5185] to-[#F54476] flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Digital Twin</h2>
            <p className="text-[10px] text-muted-foreground">
              AI that thinks in context — powered by Entity 360
            </p>
          </div>
          <Badge variant="outline" className="ml-auto text-[9px] font-bold gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Connected to {spine.connectedApps?.length || 0} sources
          </Badge>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3F5185]/10 to-[#F54476]/10 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-[#3F5185]" />
            </div>
            <h3 className="text-lg font-bold mb-1">Your Digital Twin</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Ask me anything about your accounts, signals, goals, or team. I reason over your
              Entity 360 data — truth, context, and memory — to give you grounded answers.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(prompt.text)}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-secondary/50 hover:bg-secondary text-left transition-all group border border-transparent hover:border-border"
                >
                  <prompt.icon className="w-4 h-4 text-muted-foreground group-hover:text-[#3F5185] shrink-0" />
                  <div>
                    <div className="text-xs font-medium line-clamp-2">{prompt.text}</div>
                    <div className="text-[9px] text-muted-foreground">{prompt.category}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#3F5185] to-[#F54476] flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div
              className={`max-w-[85%] ${msg.role === "user" ? "bg-[#3F5185] text-white rounded-2xl rounded-br-md px-4 py-2.5" : ""}`}
            >
              {msg.role === "assistant" && (
                <div className="space-y-3">
                  {msg.content ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  ) : msg.streaming ? (
                    <div className="flex items-center gap-2 text-muted-foreground text-xs">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {statusMessage || "Thinking..."}
                    </div>
                  ) : null}
                  {/* Entity context badge */}
                  {msg.entityContext && !msg.streaming && (
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline" className="text-[8px] font-mono gap-1">
                        <Database className="w-2.5 h-2.5" />
                        Entity 360: {msg.entityContext.name} ({msg.entityContext.type})
                      </Badge>
                    </div>
                  )}
                  {/* Action buttons (only when done streaming) */}
                  {!msg.streaming && msg.content && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => navigator.clipboard?.writeText(msg.content)}
                        className="p-1 rounded hover:bg-secondary text-muted-foreground"
                        title="Copy"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button className="p-1 rounded hover:bg-secondary text-muted-foreground">
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button className="p-1 rounded hover:bg-secondary text-muted-foreground">
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              )}
              {msg.role === "user" && <p className="text-sm">{msg.content}</p>}
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-lg bg-[#1E2A4A] flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-white" />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Input */}
      <div className="px-6 py-3 border-t border-border shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the Twin about accounts, goals, data health, or anything..."
            className="flex-1 bg-secondary/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#3F5185]/20 border border-border"
            disabled={isTyping}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isTyping}
            className="bg-[#3F5185] hover:bg-[#354775] rounded-xl w-10 h-10 shrink-0"
          >
            {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
