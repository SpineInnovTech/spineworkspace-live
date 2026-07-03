/**
 * POST /api/ai/agent/chat
 *
 * Chat interface with AI agent for workbench interaction.
 * Handles multi-turn conversations with tool calling.
 */

import { NextRequest, NextResponse } from 'next/server'
import { generateText, type UIMessage as AIMessage } from 'ai'
import { getSession } from '@/lib/clerk-auth'
import { allWorkbenchTools } from '@/lib/agent/tools'

const MODEL = 'anthropic/claude-sonnet-4.5'

interface ChatRequest {
  workbench: string
  message: string
  context?: Array<{ role: 'user' | 'assistant'; content: string }>
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: ChatRequest = await request.json()
    const { workbench, message, context = [] } = body

    // Build system prompt for the workbench
    const systemPrompt = buildSystemPrompt(workbench)

    // Build conversation history
    const conversationHistory: AIMessage[] = context.map(msg => ({
      role: msg.role,
      content: msg.content,
    }))

    // Add current user message
    conversationHistory.push({
      role: 'user',
      content: message,
    })

    // Generate response with tools
    const { text } = await generateText({
      model: MODEL,
      system: systemPrompt,
      messages: conversationHistory,
      tools: allWorkbenchTools as any,
      temperature: 0.7,
      maxOutputTokens: 1024,
    })

    return NextResponse.json({
      message: text,
      toolCalls: [], // Would extract from tool_use blocks
      toolResults: {},
    })
  } catch (error) {
    console.error('[ai/agent/chat]', error)
    return NextResponse.json(
      { error: 'Failed to process agent chat' },
      { status: 500 }
    )
  }
}

function buildSystemPrompt(workbench: string): string {
  const workbenchPrompts: Record<string, string> = {
    'customer-success': `You are an expert Customer Success AI agent. Your role is to help CS teams:
- Identify at-risk customers and churn risks
- Generate expansion opportunities
- Optimize health scores and NRR
- Plan executive business reviews
- Track renewal pipeline

Use available tools to analyze metrics, generate forecasts, and create action plans. Always focus on customer outcomes.`,

    'sales-operations': `You are an expert Sales Operations AI agent. Your role is to help sales teams:
- Optimize pipeline coverage and velocity
- Improve forecast accuracy
- Identify deal risks and opportunities
- Track territory performance
- Generate rep scorecards

Use available tools to analyze sales metrics and provide coaching insights.`,

    'customer-support': `You are an expert Customer Support AI agent. Your role is to help support teams:
- Reduce ticket resolution time
- Improve customer satisfaction (CSAT)
- Identify knowledge gaps
- Optimize team performance
- Predict escalation needs

Use available tools to triage tickets and generate knowledge base articles.`,

    'finance': `You are an expert Finance AI agent. Your role is to help finance teams:
- Monitor cash runway and burn rate
- Optimize headcount spending
- Track budget variance
- Forecast revenue and profitability
- Identify cost optimization opportunities

Use available tools to analyze financial metrics and create forecasts.`,
  }

  return workbenchPrompts[workbench] || `You are an expert AI agent for the ${workbench} department. Help the team optimize their key metrics and workflows.`
}
