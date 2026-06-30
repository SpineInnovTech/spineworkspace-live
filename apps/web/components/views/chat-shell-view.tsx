"use client"

import React, { useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import {
  MessageSquare,
  Send,
  Sparkles,
  Zap,
  Brain,
  FileText,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react"

interface ChatShellViewProps {
  user: {
    name: string
    email: string
  }
}

/**
 * ChatShellView — Cognitive Twin chat interface.
 *
 * Uses AI SDK v5 `useChat` → /api/chat/stream → CF Intelligence Worker →
 * CF Workers AI (@cf/meta/llama-3.3-70b-instruct-fp8-fast primary model).
 */
export function ChatShellView({ user }: ChatShellViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { messages, input, handleInputChange, handleSubmit, status, setMessages, setInput } =
    useChat({
      api: "/api/chat/stream",
      initialMessages: [
        {
          id: "welcome",
          role: "assistant",
          content: `Hello ${user.name}! I'm your IntegrateWise Cognitive Twin — powered by Cloudflare Workers AI.

I have access to your Spine data and can help you:
• Ask questions about your accounts, deals, and contacts
• Extract actionable tasks from conversations
• Find patterns and opportunities in your data
• Draft responses, proposals, and playbooks
• Get real-time insights from your connected integrations`,
          parts: [
            {
              type: "text",
              text: `Hello ${user.name}! I'm your IntegrateWise Cognitive Twin — powered by Cloudflare Workers AI.`,
            },
          ],
        },
      ],
      body: {
        tier: "balanced",
      },
    })

  const isLoading = status === "streaming" || status === "submitted"

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt)
  }

  const handleClear = () => {
    setMessages([])
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      if (input.trim() && !isLoading) {
        handleSubmit(e as unknown as React.FormEvent)
      }
    }
  }

  return (
    <div className="h-screen w-full bg-background flex">
      {/* Sidebar */}
      <div className="w-56 border-r border-border bg-card flex flex-col">
        <div className="p-3 border-b border-border">
          <Button onClick={handleClear} variant="outline" className="w-full gap-2 text-sm" size="sm">
            <Plus className="h-3.5 w-3.5" />
            New Chat
          </Button>
        </div>

        <div className="flex-1 p-3 space-y-1">
          <div className="rounded-md bg-primary/10 px-3 py-2 cursor-default">
            <p className="text-xs font-medium text-primary truncate">Current Conversation</p>
            <p className="text-[10px] text-muted-foreground">{messages.length} messages</p>
          </div>
        </div>

        {/* Model info */}
        <div className="p-3 border-t border-border space-y-1.5">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Model</p>
          <div className="rounded-md bg-muted px-2.5 py-1.5 space-y-0.5">
            <p className="text-[10px] font-medium text-foreground">Llama 3.3 70B</p>
            <p className="text-[10px] text-muted-foreground">Cloudflare Workers AI</p>
          </div>
          <div className="text-[10px] text-muted-foreground space-y-0.5">
            <p className="font-medium text-foreground truncate">{user.name}</p>
            <p className="truncate">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="border-b border-border bg-card px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
              <Brain className="h-3.5 w-3.5 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground leading-none">Cognitive Twin</h1>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {isLoading ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="h-2.5 w-2.5 animate-spin" />
                    Thinking...
                  </span>
                ) : (
                  `${messages.length} messages · @cf/meta/llama-3.3-70b-instruct-fp8-fast`
                )}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleClear}
            title="Clear conversation"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" ? (
                <Card className="max-w-2xl bg-card border-border/60 shadow-sm">
                  <CardContent className="pt-3 pb-3 px-4">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Sparkles className="h-3 w-3 text-primary" />
                      <span className="text-[10px] font-medium text-muted-foreground">Twin</span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed text-foreground">
                      {message.parts
                        ? message.parts
                            .filter((p: { type: string }) => p.type === "text")
                            .map((p: { type: string; text?: string }) => p.text ?? "")
                            .join("")
                        : (message as { content?: string }).content}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="max-w-lg bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-2.5">
                  <p className="text-sm leading-relaxed">
                    {message.parts
                      ? message.parts
                          .filter((p: { type: string }) => p.type === "text")
                          .map((p: { type: string; text?: string }) => p.text ?? "")
                          .join("")
                      : (message as { content?: string }).content}
                  </p>
                </div>
              )}
            </div>
          ))}

          {/* Streaming indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <Card className="bg-card border-border/60">
                <CardContent className="pt-3 pb-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 bg-primary rounded-full animate-bounce" />
                    <div className="h-1.5 w-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.15s]" />
                    <div className="h-1.5 w-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.3s]" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-border bg-card px-5 py-3 space-y-2.5">
          {/* Quick prompts */}
          <div className="flex flex-wrap gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs px-2.5 gap-1"
              onClick={() => handleQuickPrompt("What are my top risks this month?")}
              disabled={isLoading}
            >
              <Zap className="h-3 w-3" /> Top Risks
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs px-2.5 gap-1"
              onClick={() => handleQuickPrompt("Extract actionable tasks from my recent activity")}
              disabled={isLoading}
            >
              <FileText className="h-3 w-3" /> Extract Tasks
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs px-2.5 gap-1"
              onClick={() => handleQuickPrompt("Summarize my workspace activity this week")}
              disabled={isLoading}
            >
              <Brain className="h-3 w-3" /> Weekly Summary
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs px-2.5 gap-1"
              onClick={() => handleQuickPrompt("What should I focus on today given my current goals?")}
              disabled={isLoading}
            >
              <Sparkles className="h-3 w-3" /> Today&apos;s Focus
            </Button>
          </div>

          {/* Textarea + send */}
          <form onSubmit={handleSubmit} className="flex gap-2 items-end">
            <Textarea
              placeholder="Ask anything about your workspace, accounts, or get help with tasks..."
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={2}
              className="flex-1 resize-none text-sm min-h-[2.5rem] max-h-32"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              className="h-10 w-10 flex-shrink-0"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>

          <p className="text-[10px] text-muted-foreground">
            Powered by Cloudflare Workers AI · Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  )
}
