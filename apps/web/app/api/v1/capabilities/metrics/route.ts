import { NextResponse } from 'next/server'
import { bootstrapCapabilityFabric } from '@/lib/capability-fabric'

/**
 * GET /api/v1/capabilities/metrics
 * 
 * Fetch metrics and learnings for all capabilities
 */
export async function GET() {
  try {
    // Get the bootstrapped capability system
    const { engine, metricsCollector } = await bootstrapCapabilityFabric()
    
    // Export metrics
    const metricsExport = metricsCollector.exportMetrics()
    const learnings = metricsCollector.getLearnings()
    const summary = metricsCollector.getSummary()

    return NextResponse.json({
      success: true,
      data: {
        summary,
        metrics: metricsExport,
        learnings,
        timestamp: Date.now(),
      },
    })
  } catch (error) {
    console.error('[Metrics API] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch metrics' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/v1/capabilities/metrics/reset
 * 
 * Reset all metrics (for testing/demo)
 */
export async function POST() {
  try {
    const { metricsCollector } = await bootstrapCapabilityFabric()
    metricsCollector.clear()

    return NextResponse.json({
      success: true,
      message: 'Metrics cleared',
    })
  } catch (error) {
    console.error('[Metrics API] Reset error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to reset metrics' },
      { status: 500 }
    )
  }
}
