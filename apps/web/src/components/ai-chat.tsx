import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import {
  Send,
  Bot,
  User,
  Sparkles,
  Building2,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Target,
  Database,
  CheckSquare,
  Calendar,
  MessageSquare,
  Copy,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useSpine } from "./spine/spine-client";
import { type CTXEnum } from "./spine/types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date | string;
  sources?: { tool: string; entity: string }[];
  suggestions?: string[];
}

const SUGGESTED_PROMPTS = [
  { icon: Building2, text: "Which accounts are at risk of churning this quarter?", category: "Accounts" },
  { icon: TrendingUp, text: "Show me our expansion pipeline and signals", category: "Growth" },
  { icon: AlertTriangle, text: "What critical incidents need attention today?", category: "Alerts" },
  { icon: BarChart3, text: "How are we tracking against our quarterly goals?", category: "Goals" },
  { icon: Target, text: "Which team members are overloaded right now?", category: "Team" },
  { icon: Database, text: "Summarize the data health across all integrations", category: "Data" },
];

export function AIChat({ activeCtx }: { activeCtx: CTXEnum }) {
  const spine = useSpine();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `u${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      await new Promise((res) => setTimeout(res, 800));
      setMessages((prev) => [
        ...prev,
        {
          id: `a${Date.now()}`,
          role: "assistant",
          content: `You asked: "${text}". This workspace is running in connected shell mode. I can now map this to your active context (${activeCtx}).`,
          timestamp: new Date(),
          suggestions: ["Show account health", "Open tasks", "Run context summary"],
          sources: [
            { tool: "spine", entity: activeCtx },
            { tool: "workspace", entity: "current-session" },
          ],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e${Date.now()}`,
          role: "assistant",
          content: "I hit a temporary issue while thinking. Try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">IntegrateWise Intelligence</h2>
            <p className="text-[10px] text-muted-foreground">
              Ask about accounts, goals, risks, and execution.
            </p>
          </div>
          <Badge variant="outline" className="ml-auto text-[9px] font-bold gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {spine.connectedApps?.length || 0} sources
          </Badge>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500/10 to-teal-500/10 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-sky-500" />
            </div>
            <h3 className="text-lg font-bold mb-1">How can I help?</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              I can query your connected tools, summarize signals, and suggest next actions.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full">
              {SUGGESTED_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(prompt.text)}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-secondary/50 hover:bg-secondary text-left transition-all group border border-transparent hover:border-border"
                >
                  <prompt.icon className="w-4 h-4 text-muted-foreground group-hover:text-sky-500 shrink-0" />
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
          <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div className={`max-w-[85%] ${msg.role === "user" ? "bg-sky-500 text-white rounded-2xl rounded-br-md px-4 py-2.5" : ""}`}>
              {msg.role === "assistant" && (
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  {msg.sources && (
                    <div className="flex flex-wrap gap-1">
                      {msg.sources.map((s, i) => (
                        <Badge key={i} variant="outline" className="text-[8px] font-mono gap-1">
                          <Database className="w-2.5 h-2.5" />
                          {s.tool}: {s.entity}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {msg.suggestions && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestions.map((s, i) => (
                        <button key={i} onClick={() => sendMessage(s)} className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-secondary hover:bg-sky-500/10 hover:text-sky-500 transition-all border border-border">
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <button className="p-1 rounded hover:bg-secondary text-muted-foreground" aria-label="Copy response"><Copy className="w-3 h-3" /></button>
                    <button className="p-1 rounded hover:bg-secondary text-muted-foreground" aria-label="Thumbs up"><ThumbsUp className="w-3 h-3" /></button>
                    <button className="p-1 rounded hover:bg-secondary text-muted-foreground" aria-label="Thumbs down"><ThumbsDown className="w-3 h-3" /></button>
                  </div>
                </div>
              )}
              {msg.role === "user" && <p className="text-sm">{msg.content}</p>}
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-lg bg-[#1E293B] flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-white" />
              </div>
            )}
          </motion.div>
        ))}

        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="flex items-center gap-1 py-3">
              <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
              <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
              <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
            </div>
          </motion.div>
        )}
      </div>

      <div className="px-6 py-3 border-t border-border shrink-0">
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about accounts, goals, data health..."
            className="flex-1 bg-secondary/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500/20 border border-border"
          />
          <Button type="submit" size="icon" disabled={!input.trim()} className="bg-sky-500 hover:bg-sky-600 rounded-xl w-10 h-10 shrink-0">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
