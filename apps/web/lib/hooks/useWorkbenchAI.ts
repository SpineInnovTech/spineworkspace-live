/**
 * useWorkbenchAI Hook
 *
 * Comprehensive AI integration for workbenches.
 * Manages insights, analysis, recommendations, and predictions.
 */

import { useCallback, useState } from 'react'
import { useAIInsights, useAIRecommendations, type AIInsight } from './useAIInsights'

export interface WorkbenchAIState {
  insights: AIInsight[]
  recommendations: Record<string, string[]>
  analysis: string
  predictions: Record<string, any>
  isLoading: boolean
  error: string | null
}

export interface UseWorkbenchAIOptions {
  workbench: string
  metricContext: Record<string, any>
  enableAnalysis?: boolean
  enablePredictions?: boolean
  enableRecommendations?: boolean
  refreshInterval?: number
}

/**
 * Hook that manages all AI features for a workbench
 */
export function useWorkbenchAI(options: UseWorkbenchAIOptions) {
  const {
    workbench,
    metricContext,
    enableAnalysis = true,
    enablePredictions = true,
    enableRecommendations = true,
    refreshInterval = 60000,
  } = options

  const [analysis, setAnalysis] = useState<string>('')
  const [predictions, setPredictions] = useState<Record<string, any>>({})
  const [globalError, setGlobalError] = useState<string | null>(null)

  // Get insights
  const { insights, isLoading: insightsLoading, error: insightsError } = useAIInsights(
    {
      workbench,
      context: metricContext,
      includeRecommendations: enableRecommendations,
      includePredictions: enablePredictions,
    },
    { refetchInterval: refreshInterval }
  )

  // Get recommendations for each metric
  const metricIds = Object.keys(metricContext).filter(k => typeof metricContext[k] === 'object')
  const recommendationsData: Record<string, string[]> = {}
  metricIds.forEach(metricId => {
    const { recommendations } = useAIRecommendations(workbench, metricId)
    recommendationsData[metricId] = recommendations
  })

  // Generate analysis on demand
  const generateAnalysis = useCallback(async (focusArea?: string) => {
    try {
      setGlobalError(null)
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workbench,
          context: metricContext,
          focusArea,
        }),
      })

      if (!response.ok) throw new Error('Analysis failed')
      if (!response.body) throw new Error('No response body')

      // Stream the analysis
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullAnalysis = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        fullAnalysis += decoder.decode(value)
        setAnalysis(fullAnalysis)
      }

      return fullAnalysis
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Analysis failed'
      setGlobalError(msg)
      return ''
    }
  }, [workbench, metricContext])

  // Generate predictions on demand
  const generatePredictions = useCallback(async () => {
    try {
      setGlobalError(null)
      const response = await fetch('/api/ai/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workbench,
          context: metricContext,
        }),
      })

      if (!response.ok) throw new Error('Prediction failed')
      const data = await response.json()
      setPredictions(data.predictions || {})
      return data.predictions
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Prediction failed'
      setGlobalError(msg)
      return {}
    }
  }, [workbench, metricContext])

  return {
    // State
    insights,
    recommendations: recommendationsData,
    analysis,
    predictions,
    error: globalError || insightsError?.message || null,
    isLoading: insightsLoading,

    // Actions
    generateAnalysis,
    generatePredictions,

    // Metadata
    hasInsights: insights.length > 0,
    hasAnalysis: analysis.length > 0,
    hasPredictions: Object.keys(predictions).length > 0,
  }
}

/**
 * Hook to fetch AI insights for multiple workbenches
 */
export function useMultiWorkbenchAI(workbenches: string[], contextMap: Record<string, Record<string, any>>) {
  const allInsights = new Map<string, AIInsight[]>()

  workbenches.forEach(workbench => {
    const { insights } = useAIInsights(
      {
        workbench,
        context: contextMap[workbench] || {},
      },
      { enabled: !!contextMap[workbench] }
    )
    allInsights.set(workbench, insights)
  })

  return {
    insightsByWorkbench: Object.fromEntries(allInsights),
    totalInsights: Array.from(allInsights.values()).reduce((sum, arr) => sum + arr.length, 0),
  }
}

/**
 * Hook for AI-powered metric comparisons
 */
export function useAIComparison(
  workbench: string,
  metricA: Record<string, any>,
  metricB: Record<string, any>,
  timeframe?: string
) {
  const [comparison, setComparison] = useState<string>('')
  const [isComparing, setIsComparing] = useState(false)

  const compareMetrics = useCallback(async () => {
    setIsComparing(true)
    try {
      const response = await fetch('/api/ai/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workbench,
          metricA,
          metricB,
          timeframe,
        }),
      })

      if (!response.ok) throw new Error('Comparison failed')
      const data = await response.json()
      setComparison(data.comparison)
    } catch (error) {
      console.error('[useAIComparison]', error)
    } finally {
      setIsComparing(false)
    }
  }, [workbench, metricA, metricB, timeframe])

  return { comparison, isComparing, compareMetrics }
}
