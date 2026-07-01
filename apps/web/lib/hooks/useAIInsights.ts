/**
 * useAIInsights Hook
 *
 * Fetches AI-generated insights for workbench metrics and data.
 * Handles real-time insight generation, caching, and error states.
 */

import { useCallback, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

export interface AIInsightRequest {
  workbench: string // 'customer-success' | 'sales-operations' | etc
  context: Record<string, any>
  metricType?: string // 'health-score' | 'pipeline' | 'csat' | etc
  includeRecommendations?: boolean
  includePredictions?: boolean
}

export interface AIInsight {
  id: string
  workbench: string
  title: string
  description: string
  severity?: 'critical' | 'warning' | 'info'
  actionItems?: string[]
  predictedOutcome?: string
  confidence?: number
  dataPoints?: Record<string, any>
  generatedAt: number
  ttl?: number // Time to live in seconds
}

export interface UseAIInsightsOptions {
  enabled?: boolean
  refetchInterval?: number // ms
  staleTime?: number // ms
}

/**
 * Hook to fetch AI insights for workbenches
 */
export function useAIInsights(
  request: AIInsightRequest,
  options: UseAIInsightsOptions = {}
) {
  const {
    enabled = true,
    refetchInterval = 60000, // 1 minute default
    staleTime = 30000, // 30s default
  } = options

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['ai-insights', request.workbench, JSON.stringify(request.context)],
    queryFn: async () => {
      const response = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch insights: ${response.statusText}`)
      }

      return response.json() as Promise<AIInsight[]>
    },
    enabled,
    refetchInterval,
    staleTime,
  })

  return {
    insights: data || [],
    isLoading,
    error: error as Error | null,
    refetch,
  }
}

/**
 * Hook for streaming AI analysis responses
 */
export function useAIAnalysisStream(workbench: string, context: Record<string, any>) {
  const [response, setResponse] = useState<string>('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const analyze = useCallback(async () => {
    setIsAnalyzing(true)
    setError(null)
    setResponse('')

    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workbench, context }),
      })

      if (!res.ok) throw new Error('Analysis failed')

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setIsAnalyzing(false)
    }
  }, [workbench, context])

  return { response, isAnalyzing, error, analyze }
}

/**
 * Hook for AI-recommended actions
 */
export function useAIRecommendations(workbench: string, metricId: string) {
  const [recommendations, setRecommendations] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/ai/recommendations/${workbench}/${metricId}`)
        if (res.ok) {
          const data = await res.json()
          setRecommendations(data.recommendations || [])
        }
      } catch (err) {
        console.error('[useAIRecommendations]', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [workbench, metricId])

  return { recommendations, loading }
}
