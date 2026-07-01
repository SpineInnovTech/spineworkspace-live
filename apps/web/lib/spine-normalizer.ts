/**
 * Spine Normalizer: Hydrate L1 Projections with Real Spine Data
 * 
 * Converts raw Spine entities into metrics and widget data that match L1Projection structure.
 * This is the "Creamy Load" - dashboard fully hydrated with connector data.
 * 
 * Flow:
 * 1. Load L1Projection (role-based layout)
 * 2. For each metric: query Spine → calculate value + trend
 * 3. For each widget: query Spine → normalize data
 * 4. Return fully hydrated projection
 */

import type {
  L1Projection,
  MetricProjection,
  WidgetProjection,
} from "@integratewise/types"
import { querySpine } from "./spine-query"

export interface NormalizedData {
  metrics: MetricProjection[]
  widgets: WidgetProjection[]
  lastUpdated: Date
  dataFreshness: Record<string, Date> // Track when each metric was last synced
}

/**
 * Main normalizer: hydrate projection with Spine data
 * Called when user navigates to /workspace/{domain}/{view}
 */
export async function normalizeSpineForProjection(
  projection: L1Projection,
  tenantId: string,
  userId: string,
): Promise<NormalizedData> {
  const dataFreshness: Record<string, Date> = {}
  const now = new Date()

  // Hydrate metrics in parallel
  const hydratedMetrics = await Promise.all(
    projection.metrics.map(async (metric) => {
      try {
        const value = await calculateMetricValue(metric, tenantId)
        const trend = await calculateTrend(metric, tenantId)
        dataFreshness[metric.id] = now
        return {
          ...metric,
          value,
          trend,
        }
      } catch (error) {
        console.error(`[Normalizer] Failed to hydrate metric ${metric.id}:`, error)
        dataFreshness[metric.id] = new Date(0) // Mark as stale
        return metric // Return original if hydration fails
      }
    })
  )

  // Hydrate widgets in parallel
  const hydratedWidgets = await Promise.all(
    projection.widgets.map(async (widget) => {
      try {
        const data = await hydrateWidget(widget, tenantId)
        dataFreshness[widget.id] = now
        return {
          ...widget,
          data,
        }
      } catch (error) {
        console.error(`[Normalizer] Failed to hydrate widget ${widget.id}:`, error)
        dataFreshness[widget.id] = new Date(0)
        return widget
      }
    })
  )

  return {
    metrics: hydratedMetrics,
    widgets: hydratedWidgets,
    lastUpdated: now,
    dataFreshness,
  }
}

/**
 * Calculate metric value from Spine data
 * Maps data_source to entity queries
 */
async function calculateMetricValue(metric: MetricProjection, tenantId: string): Promise<number | string> {
  // Parse data source: "entity_type:field" or "entity_type:count"
  const [entityType, fieldName] = metric.data_source.split(":")

  try {
    const entities = await querySpine(entityType, { tenant_id: tenantId }, { limit: 1000 })

    if (!entities || entities.length === 0) {
      return 0
    }

    // Calculate based on field type
    if (fieldName === "count") {
      return entities.length
    }

    // Sum numeric field
    const numericValue = entities.reduce((sum, entity) => {
      const value = parseFloat(entity[fieldName] || 0)
      return sum + (isNaN(value) ? 0 : value)
    }, 0)

    // Format based on projection format
    if (metric.format === "currency") {
      return numericValue.toFixed(2)
    } else if (metric.format === "percent") {
      return `${(numericValue * 100).toFixed(1)}%`
    }

    return numericValue.toFixed(0)
  } catch (error) {
    console.warn(`[Normalizer] Could not calculate metric ${metric.id}:`, error)
    return 0
  }
}

/**
 * Calculate trend (up/down/stable) based on time series
 */
async function calculateTrend(
  metric: MetricProjection,
  tenantId: string
): Promise<"up" | "down" | "stable"> {
  const [entityType] = metric.data_source.split(":")

  try {
    // Get data from last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const entities = await querySpine(
      entityType,
      {
        tenant_id: tenantId,
        created_after: thirtyDaysAgo.toISOString(),
      },
      { limit: 1000 }
    )

    if (!entities || entities.length < 2) {
      return "stable"
    }

    // Simple trend: count first half vs second half
    const midpoint = Math.floor(entities.length / 2)
    const firstHalf = entities.slice(0, midpoint).length
    const secondHalf = entities.slice(midpoint).length

    const percentChange = ((secondHalf - firstHalf) / (firstHalf || 1)) * 100

    if (percentChange > 5) return "up"
    if (percentChange < -5) return "down"
    return "stable"
  } catch (error) {
    console.warn(`[Normalizer] Could not calculate trend for ${metric.id}:`, error)
    return "stable"
  }
}

/**
 * Hydrate widget data from Spine
 * Supports chart, table, card widget types
 */
async function hydrateWidget(widget: WidgetProjection, tenantId: string): Promise<any> {
  const [entityType, ...entityParams] = widget.data_source.split(":")

  try {
    const entities = await querySpine(
      entityType,
      { tenant_id: tenantId },
      { limit: 100 }
    )

    if (!entities) {
      return { items: [] }
    }

    // Format based on widget type
    switch (widget.type) {
      case "chart":
        return formatChartData(entities, entityParams)
      case "table":
        return formatTableData(entities)
      case "card":
        return formatCardData(entities)
      default:
        return { items: entities }
    }
  } catch (error) {
    console.warn(`[Normalizer] Could not hydrate widget ${widget.id}:`, error)
    return { items: [] }
  }
}

/**
 * Format data for chart rendering (Recharts compatible)
 */
function formatChartData(entities: any[], params: string[]): any {
  const groupBy = params[0] || "status"
  const valueField = params[1] || "count"

  // Group by field
  const grouped: Record<string, number> = {}
  entities.forEach((entity) => {
    const key = entity[groupBy] || "Unknown"
    if (valueField === "count") {
      grouped[key] = (grouped[key] || 0) + 1
    } else {
      grouped[key] = (grouped[key] || 0) + parseFloat(entity[valueField] || 0)
    }
  })

  // Convert to Recharts format
  return {
    data: Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
    })),
  }
}

/**
 * Format data for table rendering
 */
function formatTableData(entities: any[]): any {
  return {
    columns: entities.length > 0 ? Object.keys(entities[0]) : [],
    rows: entities.slice(0, 50), // Limit to 50 rows
    total: entities.length,
  }
}

/**
 * Format data for card rendering
 */
function formatCardData(entities: any[]): any {
  const first = entities[0] || {}
  return {
    title: first.name || first.title || "Card",
    value: first.value || first.count || entities.length,
    description: first.description || "",
    metadata: first,
  }
}

/**
 * Refresh specific metric with new Spine data
 * Called when user clicks "refresh" or on interval
 */
export async function refreshMetric(
  metric: MetricProjection,
  tenantId: string
): Promise<MetricProjection> {
  try {
    const value = await calculateMetricValue(metric, tenantId)
    const trend = await calculateTrend(metric, tenantId)
    return {
      ...metric,
      value,
      trend,
    }
  } catch (error) {
    console.error(`[Normalizer] Failed to refresh metric ${metric.id}:`, error)
    return metric
  }
}

/**
 * Refresh specific widget with new Spine data
 */
export async function refreshWidget(
  widget: WidgetProjection,
  tenantId: string
): Promise<WidgetProjection> {
  try {
    const data = await hydrateWidget(widget, tenantId)
    return {
      ...widget,
      data,
    }
  } catch (error) {
    console.error(`[Normalizer] Failed to refresh widget ${widget.id}:`, error)
    return widget
  }
}

/**
 * Extract metrics from projection that match specific domain
 */
export function extractMetricsForDomain(
  projection: L1Projection,
  domainId: string
): MetricProjection[] {
  // Could filter by domain if needed
  return projection.metrics
}

/**
 * Extract widgets from projection that match specific view
 */
export function extractWidgetsForView(
  projection: L1Projection,
  viewId: string
): WidgetProjection[] {
  // Could filter by view if needed
  return projection.widgets
}
