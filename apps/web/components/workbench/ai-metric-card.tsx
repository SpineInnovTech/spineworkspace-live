'use client'

/**
 * AI-Powered Metric Card
 *
 * Displays metrics with AI-generated insights, recommendations, and predictions.
 * Combines traditional KPI display with AI analysis.
 */

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Loader2, Sparkles, TrendingUp, AlertCircle } from 'lucide-react'
import { useAIRecommendations } from '@/lib/hooks/useAIInsights'
import { cn } from '@/lib/utils'

export interface AIMetricCardProps {
  workbench: string
  metricId: string
  title: string
  value: string | number
  unit?: string
  trend?: number
  threshold?: number
  thresholdType?: 'above' | 'below'
  context?: Record<string, any>
  showRecommendations?: boolean
  showPrediction?: boolean
}

export function AIMetricCard({
  workbench,
  metricId,
  title,
  value,
  unit,
  trend,
  threshold,
  thresholdType = 'above',
  context,
  showRecommendations = true,
  showPrediction = false,
}: AIMetricCardProps) {
  const { recommendations, loading } = useAIRecommendations(workbench, metricId)
  const [showDetails, setShowDetails] = useState(false)
  const [prediction, setPrediction] = useState<string | null>(null)

  // Determine status based on threshold
  const numValue = typeof value === 'string' ? parseFloat(value) : value
  let status: 'critical' | 'warning' | 'healthy' | 'unknown' = 'unknown'

  if (threshold !== undefined) {
    const isBelowThreshold =
      (thresholdType === 'below' && numValue < threshold) ||
      (thresholdType === 'above' && numValue < threshold)

    if (isBelowThreshold) {
      status = 'critical'
    } else if (trend && trend < -5) {
      status = 'warning'
    } else {
      status = 'healthy'
    }
  }

  const statusColors = {
    critical: 'bg-red-50 border-red-200',
    warning: 'bg-yellow-50 border-yellow-200',
    healthy: 'bg-green-50 border-green-200',
    unknown: 'bg-slate-50 border-slate-200',
  }

  const statusBadgeColors = {
    critical: 'bg-red-100 text-red-800',
    warning: 'bg-yellow-100 text-yellow-800',
    healthy: 'bg-green-100 text-green-800',
    unknown: 'bg-slate-100 text-slate-800',
  }

  return (
    <Card className={cn('p-4', statusColors[status])}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-bold text-foreground">{value}</span>
            {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
          </div>
        </div>
        <Badge className={statusBadgeColors[status]}>{status}</Badge>
      </div>

      {trend !== undefined && (
        <div className="flex items-center gap-1 mb-3">
          <TrendingUp
            className={cn(
              'w-4 h-4',
              trend > 0 ? 'text-green-600 rotate-0' : 'text-red-600 rotate-180'
            )}
          />
          <span className={cn('text-sm font-medium', trend > 0 ? 'text-green-600' : 'text-red-600')}>
            {trend > 0 ? '+' : ''}{trend}% from last period
          </span>
        </div>
      )}

      {/* AI Insights Section */}
      {showRecommendations && (
        <div className="mt-4 pt-4 border-t border-current/10">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            AI Insights
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          </button>

          {showDetails && (
            <div className="mt-3 space-y-2">
              {recommendations.length > 0 ? (
                recommendations.slice(0, 2).map((rec, idx) => (
                  <div key={idx} className="text-xs text-muted-foreground p-2 bg-background/50 rounded">
                    {rec}
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">No recommendations available</p>
              )}
              {recommendations.length > 2 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-auto py-1"
                  onClick={() => {
                    // Open detailed view
                  }}
                >
                  View all {recommendations.length} recommendations
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Alert if critical */}
      {status === 'critical' && (
        <div className="mt-3 flex gap-2 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>Immediate action recommended</span>
        </div>
      )}
    </Card>
  )
}
