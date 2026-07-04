'use client'

import { useEffect, useState } from 'react'
import type { PerformanceSummary, CapabilityLearning } from '@/lib/capability-fabric'

interface MetricsData {
  summary: PerformanceSummary
  learnings: CapabilityLearning[]
  timestamp: number
}

export function MetricsDashboard() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch('/api/v1/capabilities/metrics')
        if (!res.ok) throw new Error('Failed to fetch metrics')
        const { data } = await res.json()
        setMetrics(data)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
    const interval = setInterval(fetchMetrics, 5000) // Refresh every 5s
    return () => clearInterval(interval)
  }, [])

  if (loading) return <div className="p-4 text-center">Loading metrics...</div>
  if (error) return <div className="p-4 text-red-600">Error: {error}</div>
  if (!metrics) return <div className="p-4 text-center">No metrics available</div>

  const { summary, learnings } = metrics
  const successRate = ((summary.successfulExecutions / summary.totalExecutions) * 100).toFixed(1)

  return (
    <div className="space-y-6">
      {/* Performance Summary */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-600">Total Executions</p>
          <p className="text-2xl font-bold">{summary.totalExecutions}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-600">Success Rate</p>
          <p className="text-2xl font-bold">{successRate}%</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-600">Avg Execution Time</p>
          <p className="text-2xl font-bold">{summary.averageExecutionTime.toFixed(0)}ms</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-600">Patterns Detected</p>
          <p className="text-2xl font-bold">{summary.patternsDetected}</p>
        </div>
      </div>

      {/* Learnings */}
      {learnings.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="mb-4 text-lg font-semibold">Key Learnings</h3>
          <div className="space-y-3">
            {learnings.slice(0, 5).map((learning, idx) => (
              <div
                key={idx}
                className={`rounded-lg p-3 ${
                  learning.confidence > 0.8
                    ? 'border-l-4 border-green-500 bg-green-50'
                    : learning.confidence > 0.5
                      ? 'border-l-4 border-yellow-500 bg-yellow-50'
                      : 'border-l-4 border-red-500 bg-red-50'
                }`}
              >
                <p className="font-medium">
                  {learning.capabilityId}: {learning.pattern}
                </p>
                <p className="text-sm text-gray-700">{learning.recommendation}</p>
                <p className="text-xs text-gray-500">
                  Confidence: {(learning.confidence * 100).toFixed(0)}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Learnings */}
      {learnings.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
          <p className="text-sm text-gray-600">
            Execute capabilities to generate learnings and insights
          </p>
        </div>
      )}
    </div>
  )
}
