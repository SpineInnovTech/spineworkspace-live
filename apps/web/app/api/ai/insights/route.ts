/**
 * POST /api/ai/insights
 *
 * Generate AI insights based on workbench context and metrics.
 * Uses the configured AI model (Claude, GPT, or Groq) to analyze data
 * and provide actionable insights.
 */

import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { getSession } from '@/lib/clerk-auth'

// Use Anthropic Claude via Vercel AI Gateway
const MODEL = 'anthropic/claude-sonnet-4.5'

interface InsightRequest {
  workbench: string
  context: Record<string, any>
  metricType?: string
  includeRecommendations?: boolean
  includePredictions?: boolean
}

interface InsightResponse {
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
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: InsightRequest = await request.json()
    const { workbench, context, metricType = 'general', includeRecommendations = true, includePredictions = false } = body

    // Build the prompt for the AI model
    const prompt = buildInsightPrompt(
      workbench,
      context,
      metricType,
      includeRecommendations,
      includePredictions
    )

    // Generate insights using AI
    const { text } = await generateText({
      model: MODEL,
      prompt,
      temperature: 0.7,
      maxOutputTokens: 1024,
    })

    // Parse the AI response
    const insights = parseInsightResponse(text, workbench, context)

    return NextResponse.json(insights)
  } catch (error) {
    console.error('[ai/insights]', error)
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    )
  }
}

/**
 * Build the prompt for the AI model based on workbench type
 */
function buildInsightPrompt(
  workbench: string,
  context: Record<string, any>,
  metricType: string,
  includeRecommendations: boolean,
  includePredictions: boolean
): string {
  const systemPrompt = `You are an expert business intelligence analyst specializing in the ${workbench} function.
Analyze the provided metrics and context to generate actionable insights.
Focus on: anomalies, trends, risks, and opportunities.
${includeRecommendations ? 'Provide specific, actionable recommendations.' : ''}
${includePredictions ? 'Include predictions about future trends based on current data.' : ''}
Format your response as JSON with fields: title, description, severity, actionItems, predictedOutcome, confidence`

  const dataPrompt = `
  Workbench: ${workbench}
  Metric Type: ${metricType}
  Context Data: ${JSON.stringify(context, null, 2)}
  
  Analyze this data and provide structured insights.`

  return `${systemPrompt}\n\n${dataPrompt}`
}

/**
 * Parse the AI response into structured insights
 */
function parseInsightResponse(
  aiResponse: string,
  workbench: string,
  context: Record<string, any>
): InsightResponse[] {
  try {
    // Extract JSON from the response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      // If no JSON found, create a basic insight from the text
      return [{
        id: `insight-${Date.now()}`,
        workbench,
        title: 'Analysis Complete',
        description: aiResponse.slice(0, 500),
        generatedAt: Date.now(),
        dataPoints: context,
      }]
    }

    const parsed = JSON.parse(jsonMatch[0])
    return [{
      id: `insight-${Date.now()}`,
      workbench,
      title: parsed.title || 'Analysis',
      description: parsed.description || '',
      severity: parsed.severity || 'info',
      actionItems: parsed.actionItems || [],
      predictedOutcome: parsed.predictedOutcome,
      confidence: parsed.confidence || 0.5,
      generatedAt: Date.now(),
      dataPoints: context,
    }]
  } catch (error) {
    console.error('[parseInsightResponse]', error)
    // Fallback to creating a basic insight
    return [{
      id: `insight-${Date.now()}`,
      workbench,
      title: 'Analysis Generated',
      description: aiResponse,
      severity: 'info',
      generatedAt: Date.now(),
      dataPoints: context,
    }]
  }
}
