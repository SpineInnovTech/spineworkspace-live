'use client'

import { useCallback, useEffect, useState } from 'react'
import { useL1Projection } from '@/lib/l1-l2-context'
import { querySpineData } from '@/lib/spine-query'
import { normalizeSpineForProjection } from '@/lib/spine-normalizer'
import type { L1Projection } from '@integratewise/types'

interface WorkspaceData {
  projection: L1Projection
  spineData: Record<string, any>
  isLoading: boolean
  error: Error | null
  refresh: () => Promise<void>
}

/**
 * Hook: useWorkspaceLoader
 * 
 * Loads and normalizes Spine data for the current role's workbench projection.
 * Combines L1 projection metadata with real Spine data.
 * 
 * Usage:
 * ```tsx
 * const { projection, spineData, isLoading, error, refresh } = useWorkspaceLoader()
 * ```
 */
export function useWorkspaceLoader(): WorkspaceData {
  const { projection, loading: projectionLoading } = useL1Projection()
  const [spineData, setSpineData] = useState<Record<string, any>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadData = useCallback(async () => {
    if (!projection) {
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Extract all data sources from projection
      const dataSourcesToFetch = new Set<string>()

      // From metrics
      projection.metrics.forEach(metric => {
        if (metric.dataSource) {
          dataSourcesToFetch.add(metric.dataSource)
        }
      })

      // From widgets
      projection.widgets.forEach(widget => {
        if (widget.dataSource) {
          dataSourcesToFetch.add(widget.dataSource)
        }
      })

      // Fetch all data sources in parallel
      const dataFetches = Array.from(dataSourcesToFetch).map(source =>
        querySpineData(source, projection.role)
          .then(data => ({
            [source]: data,
          }))
          .catch(err => {
            console.error(`[useWorkspaceLoader] Error fetching ${source}:`, err)
            return {
              [source]: {
                error: err.message,
                records: [],
              },
            }
          })
      )

      const results = await Promise.all(dataFetches)
      const combinedData = results.reduce(
        (acc, result) => ({
          ...acc,
          ...result,
        }),
        {}
      )

      // Normalize data for display in projection
      const normalized = normalizeSpineForProjection(
        combinedData,
        projection
      )

      setSpineData(normalized)
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err))
      console.error('[useWorkspaceLoader] Error loading workspace data:', error)
      setError(error)
    } finally {
      setIsLoading(false)
    }
  }, [projection])

  // Load data when projection changes
  useEffect(() => {
    if (!projectionLoading && projection) {
      loadData()
    }
  }, [projection, projectionLoading, loadData])

  return {
    projection: projection || ({} as L1Projection),
    spineData,
    isLoading: projectionLoading || isLoading,
    error,
    refresh: loadData,
  }
}

/**
 * Hook: useWorkspaceMetric
 * 
 * Get metric value from normalized Spine data.
 * Handles formatting, trends, and fallbacks.
 * 
 * Usage:
 * ```tsx
 * const { value, trend, formatted } = useWorkspaceMetric('pipeline_value')
 * ```
 */
export function useWorkspaceMetric(metricKey: string) {
  const { spineData, projection } = useWorkspaceLoader()

  const metric = projection.metrics?.find(m => m.key === metricKey)
  const value = spineData[metricKey]

  return {
    value: value?.value ?? 0,
    trend: value?.trend ?? 0,
    formatted: value?.formatted ?? 'N/A',
    timestamp: value?.timestamp,
    meta: metric,
  }
}

/**
 * Hook: useWorkspaceWidget
 * 
 * Get widget data from normalized Spine data.
 * Handles data preparation for chart/table rendering.
 * 
 * Usage:
 * ```tsx
 * const { data, loading, error } = useWorkspaceWidget('deals_by_stage')
 * ```
 */
export function useWorkspaceWidget(widgetKey: string) {
  const { spineData, isLoading } = useWorkspaceLoader()

  const data = spineData[widgetKey] ?? { records: [], meta: {} }

  return {
    data: data.records,
    meta: data.meta,
    isLoading,
    isEmpty: !data.records || data.records.length === 0,
  }
}
