"use client"

import { useState, useRef, useEffect } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Sparkles, CheckCircle2, FileText, Lightbulb, Send, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface CognitiveTwinChatProps {
  className?: string
}

/**
 * Compact Cognitive Twin chat widget.
 * Uses AI SDK v5 useChat → /api/chat/stream → CF Workers AI.
 *
 * AI SDK v5 API: useChat({ transport, messages }) returns { messages, sendMessage, status, setMessages }.
 * Input is managed locally with useState; sendMessage({ text }) submits.
 */
export function CognitiveTwinChat({ className }: CognitiveTwinChatProps) {
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat/stream",
      body: { tier: "fast" },
    }),
    initialMessages: [
      {
        id: "welcome",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "Hello! I'm your Cognitive Twin. I can help you with questions, extract tasks, summarize content, and find connections across your workspace.",
          },
        ],
      },
    ],
  })

  const isLoading = status === "streaming" || status === "submitted"

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const submit = () => {
    const text = input.trim()
    if (!text || isLoading) return
    setInput("")
    sendMessage({ text })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  const getMessageText = (message: (typeof messages)[number]): string => {
    if (!message.parts) return ""
    return message.parts
      .filter((p: { type: string }) => p.type === "text")
      .map((p: { type: string; text?: string }) => p.text ?? "")
      .join("")
  }

  return (
    <Card className={cn("border-border/50 shadow-lg flex flex-col", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Cognitive Twin</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs gap-1">
            <Sparkles className="h-3 w-3" />
            {isLoading ? "Thinking..." : "Active"}
          </Badge>
        </div>
        <CardDescription className="text-xs leading-relaxed">
          Ask questions, get summaries, extract tasks, or draft content from your knowledge
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 flex-1">
        {/* Messages */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {getMessageText(message)}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-xl px-3 py-2 flex items-center gap-1.5">
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2 items-end">
          <Textarea
            placeholder="Ask Cognitive Twin anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            rows={1}
            className="flex-1 resize-none text-sm min-h-[2.25rem]"
          />
          <Button
            type="button"
            size="icon"
            className="h-9 w-9 flex-shrink-0"
            disabled={!input.trim() || isLoading}
            onClick={submit}
          >
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </Button>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-1.5 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs px-2 gap-1"
            disabled={isLoading}
            onClick={() => setInput("Extract tasks from my recent activity")}
          >
            <CheckCircle2 className="h-3 w-3" /> Extract Tasks
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs px-2 gap-1"
            disabled={isLoading}
            onClick={() => setInput("Summarize my workspace this week")}
          >
            <FileText className="h-3 w-3" /> Summarize
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs px-2 gap-1"
            disabled={isLoading}
            onClick={() => setInput("Find connections in my recent data")}
          >
            <Lightbulb className="h-3 w-3" /> Find Connections
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
