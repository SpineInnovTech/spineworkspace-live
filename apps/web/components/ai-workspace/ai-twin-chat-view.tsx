"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Send,
  Plus,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Brain,
  Zap,
  FileText,
  ChevronDown,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  Search,
} from "lucide-react"
import type { ChatThread } from "./ai-workspace-sidebar"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  sources?: string[]
  actions?: { label: string; icon: string }[]
}

interface AiTwinChatViewProps {
  thread: ChatThread | null
  onUpdateThread: (thread: ChatThread & { messages: Message[] }) => void
  onNewChat: () => void
  user: { name: string; email: string }
}

const QUICK_ACTIONS = [
  { label: "Top risks", icon: TrendingUp, prompt: "What are my top risks this month?" },
  { label: "Extract tasks", icon: CheckCircle2, prompt: "Extract actionable tasks from my recent activity" },
  { label: "Weekly summary", icon: FileText, prompt: "Summarize my workspace this week" },
  { label: "Find connections", icon: Search, prompt: "Find patterns and connections in my data" },
]

const MODEL_OPTIONS = [
  { id: "gpt-4o", label: "GPT-4o" },
  { id: "gpt-4o-mini", label: "GPT-4o Mini" },
  { id: "claude-3-haiku", label: "Claude 3 Haiku" },
]

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded hover:bg-[var(--ai-sidebar-hover)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)] transition-colors"
      title="Copy"
    >
      {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "init",
    role: "assistant",
    content: "Hello! I am your Cognitive Twin. I have access to your Spine data and can help you reason through decisions, extract tasks, surface insights, and draft content.\n\nWhat would you like to explore today?",
    timestamp: new Date(),
    sources: ["Adaptive Spine", "Memory", "Entity360"],
    actions: [
      { label: "Extract Tasks", icon: "checkcircle" },
      { label: "Find Connections", icon: "search" },
      { label: "Summarize", icon: "filetext" },
      { label: "Draft Response", icon: "pen" },
    ],
  },
]

export function AiTwinChatView({ thread, onUpdateThread, onNewChat, user }: AiTwinChatViewProps) {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModel, setSelectedModel] = useState(MODEL_OPTIONS[0])
  const [showModelPicker, setShowModelPicker] = useState(false)
  const [showSources, setShowSources] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [input])

  const sendMessage = useCallback(
    async (text?: string) => {
      const content = (text ?? input).trim()
      if (!content || isLoading) return

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMsg])
      setInput("")
      setIsLoading(true)

      // Simulate AI response (wire to /api/ai/chat in production)
      setTimeout(() => {
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `I understand you are asking: "${content}"\n\nIn the production system, I would:\n1. Query your Adaptive Spine for relevant events and signals\n2. Search your Memory scopes (Org, Work, Personal) for related context\n3. Apply Entity360 to surface account and relationship data\n4. Route to the optimal model (${selectedModel.label}) for your query type\n5. Generate structured insights with actionable next steps\n6. Surface governance checkpoints where human review is needed\n\nYour query has been routed to the Twin Runtime. Connected to: Adaptive Spine, Memory, Entity360, Governance.`,
          timestamp: new Date(),
          sources: ["Adaptive Spine", "Memory — Work", "Entity360"],
          actions: [
            { label: "Create Task", icon: "plus" },
            { label: "Update Memory", icon: "brain" },
            { label: "Draft Proposal", icon: "filetext" },
          ],
        }
        setMessages((prev) => [...prev, assistantMsg])
        setIsLoading(false)
      }, 1400)
    },
    [input, isLoading, selectedModel.label]
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      sendMessage()
    }
  }

  const userInitials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--ai-card-border)] shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center">
            <Brain className="h-4 w-4 text-primary" />
          </div>
          <span className="text-sm font-semibold text-[var(--ai-fg)]">
            {thread?.title ?? "Cognitive Twin"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Model picker */}
          <div className="relative">
            <button
              onClick={() => setShowModelPicker(!showModelPicker)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--ai-card-border)] bg-[var(--ai-card)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)] hover:border-primary/40 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {selectedModel.label}
              <ChevronDown className="h-3 w-3" />
            </button>
            {showModelPicker && (
              <div className="absolute right-0 top-9 z-50 w-44 rounded-xl border border-[var(--ai-card-border)] bg-[var(--ai-card)] shadow-lg overflow-hidden">
                {MODEL_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedModel(m)
                      setShowModelPicker(false)
                    }}
                    className={[
                      "w-full text-left px-3 py-2 text-sm transition-colors",
                      selectedModel.id === m.id
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-[var(--ai-fg)] hover:bg-[var(--ai-sidebar-hover)]",
                    ].join(" ")}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sources toggle */}
          <button
            onClick={() => setShowSources(!showSources)}
            className={[
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors",
              showSources
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-[var(--ai-card-border)] bg-[var(--ai-card)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)]",
            ].join(" ")}
          >
            <Zap className="h-3.5 w-3.5" />
            Spine
          </button>

          <button
            onClick={onNewChat}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--ai-card-border)] bg-[var(--ai-card)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)] hover:border-primary/40 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            New
          </button>
        </div>
      </div>

      {/* Sources panel */}
      {showSources && (
        <div className="flex items-center gap-4 px-6 py-2.5 border-b border-[var(--ai-card-border)] bg-[var(--ai-card)] shrink-0">
          {[
            { label: "Spine Events", value: "1,234 this month" },
            { label: "Memory", value: "159 items" },
            { label: "Connected Apps", value: "8 active" },
            { label: "Model", value: selectedModel.label },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--ai-muted)]">{label}:</span>
              <span className="text-xs font-medium text-[var(--ai-fg)]">{value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-6 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              {/* Avatar */}
              {msg.role === "assistant" ? (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Brain className="h-4 w-4 text-primary" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-primary-foreground text-xs font-semibold">{userInitials}</span>
                </div>
              )}

              <div className={`flex flex-col gap-2 min-w-0 max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"}`}>
                {/* Bubble */}
                <div
                  className={[
                    "px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-[var(--ai-card)] border border-[var(--ai-card-border)] text-[var(--ai-fg)] rounded-tl-sm",
                  ].join(" ")}
                >
                  {msg.content}
                </div>

                {/* Sources */}
                {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {msg.sources.map((s) => (
                      <span
                        key={s}
                        className="text-[11px] bg-[var(--ai-sidebar-hover)] text-[var(--ai-muted)] px-2 py-0.5 rounded-full border border-[var(--ai-card-border)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action buttons */}
                {msg.role === "assistant" && msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap gap-2 px-1">
                    {msg.actions.map((action) => (
                      <Button
                        key={action.label}
                        variant="outline"
                        size="sm"
                        className={[
                          "text-xs h-7 px-2.5 rounded-lg",
                          "border-[var(--ai-card-border)] bg-[var(--ai-card)]",
                          "text-[var(--ai-fg)] hover:border-primary/40 hover:bg-primary/5",
                        ].join(" ")}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                )}

                {/* Reaction row for assistant */}
                {msg.role === "assistant" && msg.id !== "init" && (
                  <div className="flex items-center gap-1 px-1">
                    <CopyButton text={msg.content} />
                    <button className="p-1.5 rounded hover:bg-[var(--ai-sidebar-hover)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)] transition-colors">
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                    <button className="p-1.5 rounded hover:bg-[var(--ai-sidebar-hover)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)] transition-colors">
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                    <button className="p-1.5 rounded hover:bg-[var(--ai-sidebar-hover)] text-[var(--ai-muted)] hover:text-[var(--ai-fg)] transition-colors">
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Brain className="h-4 w-4 text-primary" />
              </div>
              <div className="bg-[var(--ai-card)] border border-[var(--ai-card-border)] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t border-[var(--ai-card-border)] shrink-0">
        <div className="max-w-3xl mx-auto space-y-2">
          {/* Quick actions row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_ACTIONS.map(({ label, icon: Icon, prompt }) => (
              <button
                key={label}
                onClick={() => sendMessage(prompt)}
                className={[
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg whitespace-nowrap",
                  "text-xs border border-[var(--ai-card-border)] bg-[var(--ai-card)]",
                  "text-[var(--ai-muted)] hover:text-[var(--ai-fg)] hover:border-primary/40",
                  "transition-colors shrink-0",
                ].join(" ")}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Textarea */}
          <div className={[
            "flex items-end gap-2 p-3 rounded-xl border transition-colors",
            "bg-[var(--ai-input-bg)] border-[var(--ai-input-border)]",
            "focus-within:border-primary/40",
          ].join(" ")}>
            <Textarea
              ref={textareaRef}
              placeholder="Message your Twin... (Shift + Enter for new line)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={isLoading}
              className={[
                "flex-1 resize-none border-0 bg-transparent text-sm p-0",
                "text-[var(--ai-fg)] placeholder:text-[var(--ai-muted)]",
                "focus-visible:ring-0 focus-visible:ring-offset-0",
                "min-h-[24px] max-h-[200px]",
              ].join(" ")}
            />
            <Button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-8 w-8 rounded-lg shrink-0 bg-primary hover:bg-primary/90 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>

          <p className="text-[11px] text-center text-[var(--ai-muted)]">
            Connected to Adaptive Spine &middot; Shift + Enter for new line
          </p>
        </div>
      </div>
    </div>
  )
}
