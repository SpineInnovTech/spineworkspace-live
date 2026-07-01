'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Sparkles, MessageCircle, AlertCircle } from 'lucide-react'
import { useL1Projection } from '@/lib/l1-l2-context'
import { isFeatureEnabled, getEnabledFeatures } from '@/lib/ai-features'
import { useChat } from 'ai/react'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  metadata?: {
    feature?: string
    confidence?: number
    context?: Record<string, any>
  }
}

/**
 * AI Home Component
 * 
 * Central hub for AI-powered insights and conversation.
 * Features:
 * - Conversational interface
 * - Contextual insights from metrics
 * - Quick action suggestions
 * - Feature gradual rollout
 */
export function AIHome() {
  const { projection } = useL1Projection()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const userId = projection?.user_id

  const chatEnabled = isFeatureEnabled('chat_interface', userId)
  const insightEnabled = isFeatureEnabled('insight_generation', userId)
  const enabledFeatures = getEnabledFeatures(userId)

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  if (!chatEnabled) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <Card className="max-w-md p-8 border-2 border-primary/20">
          <div className="text-center space-y-4">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-xl font-semibold">AI Features Coming Soon</h2>
            <p className="text-sm text-muted-foreground">
              AI-powered insights and recommendations are being prepared for your workspace.
            </p>
            <Button disabled className="w-full">
              Notify When Ready
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!input.trim()) return

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Call AI backend
      const response = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          role: projection?.user_role,
          context: {
            workbench: projection?.workbench,
            domain: projection?.domain,
            features: enabledFeatures,
          },
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const data = await response.json()

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
        metadata: {
          feature: data.feature,
          confidence: data.confidence,
          context: data.context,
        },
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('[AIHome] Error:', error)

      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        role: 'system',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b px-6 py-4 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-bold">AI Assistant</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Context-aware insights for your {projection?.workbench} workbench
        </p>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-96 text-center">
              <MessageCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Ask me about your metrics, trends, or get recommendations for actions.
              </p>

              {/* Quick prompts */}
              <div className="mt-6 grid grid-cols-2 gap-2 w-full">
                {getQuickPrompts(projection?.workbench).map(prompt => (
                  <Button
                    key={prompt}
                    variant="outline"
                    className="text-xs h-auto py-2 px-3 text-left"
                    onClick={() => {
                      setInput(prompt)
                    }}
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {messages.map(message => (
            <div
              key={message.id}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : message.role === 'system'
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-muted text-foreground'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                {message.metadata?.confidence && (
                  <p className="text-xs opacity-70 mt-1">
                    Confidence: {Math.round(message.metadata.confidence * 100)}%
                  </p>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted px-4 py-2 rounded-lg">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Feature Status */}
      {enabledFeatures.length > 0 && (
        <div className="px-6 py-2 text-xs text-muted-foreground border-t">
          Active features: {enabledFeatures.join(', ')}
        </div>
      )}

      {/* Input Area */}
      <div className="border-t p-4 bg-background">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            placeholder="Ask me anything about your workspace..."
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={isLoading || !input.trim()}
            size="icon"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}

/**
 * Get contextual quick prompts for workbench
 */
function getQuickPrompts(workbench?: string): string[] {
  const basePrompts = [
    'What trends do you see?',
    'Any anomalies detected?',
    'What should I focus on?',
    'Suggest next action',
  ]

  return basePrompts
}
