/**
 * POST /api/ai/compare
 *
 * Compare metrics and provide AI analysis of differences.
 */

import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { getSession } from '@/lib/clerk-auth'

const MODEL = 'anthropic/claude-sonnet-4.5'

interface CompareRequest {
  workbench: string
  metricA: Record<string, any>
  metricB: Record<string, any>
  timeframe?: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: CompareRequest = await request.json()
    const { workbench, metricA, metricB, timeframe } = body

    const prompt = `Compare these two metrics from the ${workbench} department and provide analysis:

Metric A: ${JSON.stringify(metricA, null, 2)}
Metric B: ${JSON.stringify(metricB, null, 2)}
${timeframe ? `Timeframe: ${timeframe}` : ''}

Provide:
1. Key differences
2. Which is performing better and why
3. Trends comparison
4. Recommendations based on comparison
5. Predicted outcomes if current trends continue`

    const { text } = await generateText({
      model: MODEL,
      prompt,
      temperature: 0.7,
      maxOutputTokens: 1024,
    })

    return NextResponse.json({
      comparison: text,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[ai/compare]', error)
    return NextResponse.json(
      { error: 'Failed to compare metrics' },
      { status: 500 }
    )
  }
}
