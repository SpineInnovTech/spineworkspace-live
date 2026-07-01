/**
 * POST /api/v1/memory
 * Capture and manage conversational/organizational memory
 * 
 * GET /api/v1/memory
 * List memories with filtering
 */

import { NextRequest, NextResponse } from 'next/server'
import { session } from '@descope/nextjs-sdk/server'

interface CaptureMemoryRequest {
  type: 'conversation' | 'insight' | 'decision' | 'pattern' | 'workflow'
  title: string
  content: string
  source: {
    type: 'ai_chat' | 'metric' | 'user_input'
    reference_id: string
  }
  options?: {
    confidence?: number
    relevance?: number
    impact?: number
    tags?: string[]
    expiresAt?: string
  }
}

interface MemoryListQuery {
  type?: string
  scope?: string
  tags?: string
  onlyVerified?: string
  minScore?: string
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const authInfo = await session()
    const userId = authInfo?.token.sub

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body: CaptureMemoryRequest = await req.json()

    // Validate required fields
    if (!body.type || !body.title || !body.content || !body.source) {
      return NextResponse.json(
        { error: 'Missing required fields: type, title, content, source' },
        { status: 400 }
      )
    }

    // TODO: Call memory governance service
    const response = {
      id: `mem_${Date.now()}`,
      type: body.type,
      scope: 'user',
      title: body.title,
      content: body.content,
      created_by: userId,
      created_at: new Date().toISOString(),
      confidence: body.options?.confidence ?? 0.7,
      relevance: body.options?.relevance ?? 0.6,
      impact: body.options?.impact ?? 0.5,
      promotion_score: 0.6,
      verified: false,
      tags: body.options?.tags ?? [],
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('[api/memory] POST Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const authInfo = await session()
    const userId = authInfo?.token.sub

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const searchParams = req.nextUrl.searchParams
    const filters = {
      type: searchParams.get('type') || undefined,
      scope: searchParams.get('scope') || undefined,
      tags: searchParams.get('tags')?.split(',') || undefined,
      onlyVerified: searchParams.get('onlyVerified') === 'true',
      minScore: searchParams.get('minScore') 
        ? parseFloat(searchParams.get('minScore')!)
        : undefined,
    }

    // TODO: Call memory governance service to list memories

    const response = {
      memories: [],
      total: 0,
      filters,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('[api/memory] GET Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
