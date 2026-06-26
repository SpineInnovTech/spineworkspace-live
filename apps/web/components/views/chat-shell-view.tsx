"use client"

import React, { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  MessageSquare,
  Send,
  Sparkles,
  Zap,
  Brain,
  FileText,
  Plus,
  MoreVertical,
  Copy,
  Trash2,
  Search,
} from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  sources?: string[]
  actions?: string[]
}

interface ChatThread {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

interface ChatShellViewProps {
  user: {
    name: string
    email: string
  }
}

export function ChatShellView({ user }: ChatShellViewProps) {
  const [threads, setThreads] = useState<ChatThread[]>([
    {
      id: "default",
      title: "New Conversation",
      messages: [
        {
          id: "1",
          role: "assistant",
          content: `Hello ${user.name}! I'm your IntegrateWise Cognitive Twin. I have access to your Spine data and can help you:

• Ask questions about your accounts, deals, and contacts
• Extract actionable tasks from conversations
• Find patterns and opportunities in your data
• Draft responses and content
• Get real-time insights from connected apps`,
          timestamp: new Date(),
          actions: ["Extract Tasks", "Find Connections", "Summarize", "Draft Response"],
        },
      ],
    },
  ])

  const [currentThreadId, setCurrentThreadId] = useState("default")
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [showContext, setShowContext] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const currentThread = threads.find((t) => t.id === currentThreadId) || threads[0]

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [currentThread.messages])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    }

    const updatedThread = {
      ...currentThread,
      messages: [...currentThread.messages, userMessage],
      updatedAt: new Date(),
    }

    setThreads((prev) =>
      prev.map((t) => (t.id === currentThreadId ? updatedThread : t))
    )

    setInput("")
    setIsLoading(true)

    // Simulate AI response (in real implementation, call Core Engine API)
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I understand you're asking: "${userMessage.content}"

In the production system, I would:
1. Query your Spine events and memory
2. Route to the appropriate AI model (Claude, GPT-4, etc.)
3. Provide context-aware insights
4. Suggest actionable next steps
5. Surface relevant connections to your data

This chat is connected to:
• Your account data (Stripe, HubSpot, etc.)
• Memory scopes (org, work, personal)
• Task generation system
• Multi-source integrations
• Real-time event ingestion`,
        timestamp: new Date(),
        sources: ["Spine Events", "Memory", "Task Engine"],
        actions: ["Create Task", "Update Memory", "Draft Proposal"],
      }

      setThreads((prev) =>
        prev.map((t) =>
          t.id === currentThreadId
            ? {
                ...t,
                messages: [...t.messages, assistantMessage],
                updatedAt: new Date(),
              }
            : t
        )
      )

      setIsLoading(false)
    }, 1500)
  }

  const createNewThread = () => {
    const newThread: ChatThread = {
      id: Date.now().toString(),
      title: "New Conversation",
      messages: [
        {
          id: "1",
          role: "assistant",
          content: `Ready to chat! I can help you with anything related to your IntegrateWise workspace.`,
          timestamp: new Date(),
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    setThreads((prev) => [newThread, ...prev])
    setCurrentThreadId(newThread.id)
  }

  const deleteThread = (threadId: string) => {
    const filtered = threads.filter((t) => t.id !== threadId)
    setThreads(filtered)
    if (currentThreadId === threadId) {
      setCurrentThreadId(filtered[0]?.id || "default")
    }
  }

  return (
    <div className="h-screen w-full bg-background flex">
      {/* Sidebar - Thread List */}
      <div className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <Button onClick={createNewThread} className="w-full gap-2">
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {threads.map((thread) => (
            <div
              key={thread.id}
              className={`p-3 rounded-lg cursor-pointer transition-colors ${
                currentThreadId === thread.id
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted text-foreground"
              }`}
            >
              <div
                onClick={() => setCurrentThreadId(thread.id)}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium truncate">{thread.title}</p>
                <p className="text-xs opacity-70">
                  {thread.messages.length} messages
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-border space-y-2">
          <div className="text-xs text-muted-foreground">
            <p className="font-semibold mb-1">Logged in as</p>
            <p className="truncate">{user.name}</p>
            <p className="truncate text-[11px]">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-5 w-5 text-primary" />
            <div>
              <h1 className="font-semibold">{currentThread.title}</h1>
              <p className="text-xs text-muted-foreground">
                {currentThread.messages.length} messages · Last updated{" "}
                {currentThread.updatedAt.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowContext(!showContext)}
            >
              <Brain className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (currentThreadId !== "default") {
                  deleteThread(currentThreadId)
                }
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Context Panel */}
        {showContext && (
          <div className="border-b border-border bg-muted/30 px-6 py-4 grid grid-cols-3 gap-4">
            <Card className="bg-background border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Spine Connection
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p>
                  <strong>Status:</strong> Connected
                </p>
                <p>
                  <strong>Events:</strong> 1,234 this month
                </p>
                <p>
                  <strong>Sources:</strong> 8 integrations
                </p>
              </CardContent>
            </Card>

            <Card className="bg-background border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  Memory Scopes
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p>
                  <strong>Org:</strong> 47 items
                </p>
                <p>
                  <strong>Work:</strong> 89 items
                </p>
                <p>
                  <strong>Personal:</strong> 23 items
                </p>
              </CardContent>
            </Card>

            <Card className="bg-background border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  AI Models
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p>
                  <strong>Primary:</strong> GPT-4
                </p>
                <p>
                  <strong>Fast:</strong> Claude 3 Haiku
                </p>
                <p>
                  <strong>Complex:</strong> GPT-4o
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {currentThread.messages.map((message, index) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-lg ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-3"
                    : ""
                }`}
              >
                {message.role === "assistant" && (
                  <Card className="bg-muted border-border/50">
                    <CardContent className="pt-4">
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">
                        {message.content}
                      </p>

                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap gap-1">
                          {message.sources.map((source) => (
                            <span
                              key={source}
                              className="text-xs bg-background/50 text-foreground px-2 py-1 rounded"
                            >
                              📍 {source}
                            </span>
                          ))}
                        </div>
                      )}

                      {message.actions && message.actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {message.actions.map((action) => (
                            <Button
                              key={action}
                              variant="outline"
                              size="sm"
                              className="text-xs"
                            >
                              {action}
                            </Button>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {message.role === "user" && (
                  <p className="text-sm">{message.content}</p>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted border border-border/50 rounded-lg px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-primary rounded-full animate-bounce" />
                  <div className="h-2 w-2 bg-primary rounded-full animate-bounce delay-100" />
                  <div className="h-2 w-2 bg-primary rounded-full animate-bounce delay-200" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-border bg-card px-6 py-4 space-y-3">
          {/* Quick prompts */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() =>
                setInput("What are my top risks this month?")
              }
            >
              <Zap className="h-3 w-3 mr-1" />
              Top Risks
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => setInput("Extract actionable tasks from my recent events")}
            >
              <FileText className="h-3 w-3 mr-1" />
              Extract Tasks
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() =>
                setInput("Summarize my workspace this week")
              }
            >
              <Brain className="h-3 w-3 mr-1" />
              Weekly Summary
            </Button>
          </div>

          {/* Input field */}
          <div className="flex gap-2">
            <Input
              placeholder="Ask anything about your workspace, data, or get help with tasks..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            💡 Chat is connected to your Spine. Shift + Enter for multiline.
          </p>
        </div>
      </div>
    </div>
  )
}
