/**
 * POST /api/ai/predict
 *
 * Generate AI predictions based on historical data and trends.
 * Provides forecasts for key metrics in workbenches.
 */

import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { getSession } from '@/lib/clerk-auth'

const MODEL = 'anthropic/claude-sonnet-4.5'

interface PredictRequest {
  workbench: string
  context: Record<string, any>
  timeframe?: '1week' | '1month' | '3month' | '6month'
  confidenceThreshold?: number
}

interface Prediction {
  metric: string
  current: number
  predicted: number
  change: number
  changePercent: number
  confidence: number
  timeframe: string
  reasoning: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: PredictRequest = await request.json()
    const {
      workbench,
      context,
      timeframe = '1month',
      confidenceThreshold = 0.7,
    } = body

    const prompt = buildPredictionPrompt(workbench, context, timeframe)

    const { text } = await generateText({
      model: MODEL,
      prompt,
      temperature: 0.5,
      maxOutputTokens: 2048,
    })

    // Parse predictions from response
    const predictions = parsePredictions(text, timeframe, confidenceThreshold)

    return NextResponse.json({
      predictions,
      timeframe,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[ai/predict]', error)
    return NextResponse.json(
      { error: 'Failed to generate predictions', predictions: [] },
      { status: 500 }
    )
  }
}

function buildPredictionPrompt(
  workbench: string,
  context: Record<string, any>,
  timeframe: string
): string {
  const timeframeMap = {
    '1week': '1 week',
    '1month': '1 month',
    '3month': '3 months',
    '6month': '6 months',
  }

  return `You are a forecasting expert for the ${workbench} department.

Based on the following historical data and trends, predict how key metrics will change over the next ${timeframeMap[timeframe] || '1 month'}.

Historical Data: ${JSON.stringify(context, null, 2)}

For each significant metric, provide:
1. Current value
2. Predicted value
3. Expected change (absolute and percent)
4. Confidence level (0-1)
5. Reasoning

Format as JSON array: [{ metric, current, predicted, change, changePercent, confidence, reasoning }, ...]

Base predictions on:
- Historical trends
- Seasonality patterns
- Industry benchmarks
- Current market conditions
- Business momentum`
}

function parsePredictions(
  aiResponse: string,
  timeframe: string,
  confidenceThreshold: number
): Prediction[] {
  try {
    // Extract JSON array from response
    const jsonMatch = aiResponse.match(/\[\s*\{[\s\S]*?\}\s*\]/m)
    if (!jsonMatch) {
      return []
    }

    const parsed = JSON.parse(jsonMatch[0]) as Array<{
      metric: string
      current: number
      predicted: number
      change?: number
      changePercent?: number
      confidence: number
      reasoning: string
    }>

    return parsed
      .filter(p => p.confidence >= confidenceThreshold)
      .map(p => ({
        metric: p.metric,
        current: p.current,
        predicted: p.predicted,
        change: p.change ?? p.predicted - p.current,
        changePercent: p.changePercent ?? ((p.predicted - p.current) / p.current) * 100,
        confidence: Math.min(1, p.confidence),
        timeframe,
        reasoning: p.reasoning,
      }))
  } catch (error) {
    console.error('[parsePredictions]', error)
    return []
  }
}
