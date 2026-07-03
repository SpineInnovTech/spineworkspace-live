/**
 * POST /api/ai/analyze
 *
 * Stream AI analysis response for workbench data.
 * Supports real-time streaming of analysis results.
 */

import { NextRequest, NextResponse } from 'next/server'
import { streamText } from 'ai'
import { getSession } from '@/lib/clerk-auth'

const MODEL = 'anthropic/claude-sonnet-4.5'

interface AnalyzeRequest {
  workbench: string
  context: Record<string, any>
  focusArea?: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: AnalyzeRequest = await request.json()
    const { workbench, context, focusArea } = body

    const prompt = buildAnalysisPrompt(workbench, context, focusArea)

    const { toTextStream } = await streamText({
      model: MODEL,
      prompt,
      temperature: 0.7,
      maxOutputTokens: 2048,
    })

    // Convert to readable stream for HTTP response
    const stream = toTextStream()

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('[ai/analyze]', error)
    return NextResponse.json(
      { error: 'Failed to analyze data' },
      { status: 500 }
    )
  }
}

function buildAnalysisPrompt(
  workbench: string,
  context: Record<string, any>,
  focusArea?: string
): string {
  return `You are an expert analyst for the ${workbench} department.
  
Analyze the following data and provide detailed insights:

${focusArea ? `Focus Area: ${focusArea}\n` : ''}
Data: ${JSON.stringify(context, null, 2)}

Provide:
1. Key observations and patterns
2. Anomalies or concerns
3. Opportunities or recommendations
4. Predictions or forecasts
5. Suggested actions

Be specific, actionable, and data-driven.`
}
