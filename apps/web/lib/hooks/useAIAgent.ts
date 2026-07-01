/**
 * useAIAgent Hook
 *
 * Chat-based AI agent for workbenches.
 * Provides conversational interface to AI agent tools.
 */

import { useCallback, useState } from 'react'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  toolCalls?: ToolCall[]
  toolResults?: Record<string, any>
}

export interface ToolCall {
  id: string
  name: string
  args: Record<string, any>
  result?: any
}

export interface UseAIAgentOptions {
  workbench: string
  onMessageReceived?: (message: Message) => void
  onError?: (error: Error) => void
}

/**
 * Hook for conversational AI agent interaction
 */
export function useAIAgent(options: UseAIAgentOptions) {
  const { workbench, onMessageReceived, onError } = options

  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendMessage = useCallback(
    async (userMessage: string) => {
      setIsLoading(true)
      setError(null)

      try {
        // Add user message to history
        const userMsg: Message = {
          id: `msg-${Date.now()}`,
          role: 'user',
          content: userMessage,
          timestamp: new Date(),
        }
        setMessages(prev => [...prev, userMsg])

        // Send to API
        const response = await fetch('/api/ai/agent/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workbench,
            message: userMessage,
            context: messages.map(m => ({
              role: m.role,
              content: m.content,
            })),
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to get response from agent')
        }

        const data = await response.json()

        // Add assistant message
        const assistantMsg: Message = {
          id: `msg-${Date.now()}-reply`,
          role: 'assistant',
          content: data.message,
          timestamp: new Date(),
          toolCalls: data.toolCalls,
          toolResults: data.toolResults,
        }
        setMessages(prev => [...prev, assistantMsg])

        if (onMessageReceived) {
          onMessageReceived(assistantMsg)
        }

        return assistantMsg
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error'
        setError(errorMsg)
        if (onError) {
          onError(err instanceof Error ? err : new Error(errorMsg))
        }
      } finally {
        setIsLoading(false)
      }
    },
    [workbench, messages, onMessageReceived, onError]
  )

  const clearMessages = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  const retryLastMessage = useCallback(async () => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage.role === 'user') {
        setMessages(prev => prev.slice(0, -1))
        await sendMessage(lastMessage.content)
      }
    }
  }, [messages, sendMessage])

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    retryLastMessage,
  }
}

/**
 * Hook for streaming AI agent responses
 */
export function useAIAgentStream(workbench: string) {
  const [response, setResponse] = useState<string>('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const streamResponse = useCallback(
    async (userMessage: string, context: Array<{ role: string; content: string }> = []) => {
      setIsStreaming(true)
      setError(null)
      setResponse('')

      try {
        const res = await fetch('/api/ai/agent/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workbench,
            message: userMessage,
            context,
          }),
        })

        if (!res.ok) throw new Error('Streaming failed')
        if (!res.body) throw new Error('No response body')

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let fullResponse = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          fullResponse += chunk
          setResponse(fullResponse)
        }

        return fullResponse
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Streaming failed'
        setError(errorMsg)
        return ''
      } finally {
        setIsStreaming(false)
      }
    },
    [workbench]
  )

  return {
    response,
    isStreaming,
    error,
    streamResponse,
  }
}

/**
 * Hook for quick actions through AI
 */
export function useAIQuickAction(workbench: string, actionType: string) {
  const [result, setResult] = useState<any>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(
    async (params: Record<string, any>) => {
      setIsExecuting(true)
      setError(null)

      try {
        const response = await fetch('/api/ai/agent/quick-action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workbench,
            actionType,
            params,
          }),
        })

        if (!response.ok) throw new Error('Action failed')
        const data = await response.json()
        setResult(data)
        return data
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Action failed'
        setError(errorMsg)
        throw err
      } finally {
        setIsExecuting(false)
      }
    },
    [workbench, actionType]
  )

  return {
    result,
    isExecuting,
    error,
    execute,
  }
}
