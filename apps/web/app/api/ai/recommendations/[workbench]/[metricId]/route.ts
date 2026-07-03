/**
 * GET /api/ai/recommendations/[workbench]/[metricId]
 *
 * Get AI-recommended actions for a specific metric in a workbench.
 */

import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { getSession } from '@/lib/clerk-auth'

const MODEL = 'anthropic/claude-sonnet-4.5'

export async function GET(
  request: NextRequest,
  { params }: { params: { workbench: string; metricId: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { workbench, metricId } = params

    // Build prompt for recommendations
    const prompt = `As a ${workbench} expert, provide 3-5 specific, actionable recommendations to improve the metric: ${metricId}.

Format as JSON with array: { "recommendations": ["action 1", "action 2", ...] }

Each recommendation should be:
- Specific and actionable
- Based on industry best practices
- Achievable within 1-4 weeks
- Measurable with clear success criteria`

    const { text } = await generateText({
      model: MODEL,
      prompt,
      temperature: 0.7,
      maxOutputTokens: 1024,
    })

    // Parse recommendations
    try {
      const match = text.match(/\{[\s\S]*\}/)
      if (match) {
        const parsed = JSON.parse(match[0])
        return NextResponse.json(parsed)
      }
    } catch {
      // Fallback if parsing fails
    }

    // Extract recommendations from text
    const recommendations = text
      .split('\n')
      .filter(line => line.trim().startsWith('-') || line.trim().match(/^\d+\./))
      .map(line => line.replace(/^[-\d.]\s+/, '').trim())
      .filter(r => r.length > 0)

    return NextResponse.json({ recommendations })
  } catch (error) {
    console.error('[ai/recommendations]', error)
    return NextResponse.json(
      { error: 'Failed to generate recommendations', recommendations: [] },
      { status: 500 }
    )
  }
}
