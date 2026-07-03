/**
 * Chat API Routes — Proxy to Gateway v1 Contract
 * 
 * These routes bridge the Next.js frontend to the locked Gateway backend.
 * All chat communication flows through: POST /api/v1/chat/message
 * 
 * Architecture:
 *   Next.js App → POST /api/chat → Gateway POST /api/v1/chat/message
 *   Next.js App → GET  /api/chat → Gateway GET  /api/v1/chat/history
 */

import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/clerk-auth"

const GATEWAY_URL = process.env.GATEWAY_URL || "https://integratewise-gateway.workers.dev"

/**
 * POST /api/chat
 * 
 * Send message to Gateway and receive AI response with context.
 * 
 * Request body:
 *   - threadId: string (required)
 *   - content: string (required, the user's message)
 *   - context: object (optional, additional context for AI)
 * 
 * Response:
 *   - message: ChatMessage (AI response with sources and actions)
 *   - updatedThread: ChatThread (updated thread metadata)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { threadId, content, context } = await request.json()

    if (!threadId || !content) {
      return NextResponse.json(
        { error: "threadId and content required" },
        { status: 400 }
      )
    }

    // Get the session token (from your auth system)
    // In production, this would be an actual JWT or session token
    const authToken = request.headers.get("Authorization") || `Bearer ${session.sessionId}`

    // Call Gateway: POST /api/v1/chat/message
    const gatewayResponse = await fetch(`${GATEWAY_URL}/api/v1/chat/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authToken,
      },
      body: JSON.stringify({
        threadId,
        content,
        context,
      }),
    })

    if (!gatewayResponse.ok) {
      const error = await gatewayResponse.json()
      return NextResponse.json(error, { status: gatewayResponse.status })
    }

    const data = await gatewayResponse.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[API /chat POST] Error:", error)
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Failed to send message" },
      { status: 500 }
    )
  }
}

/**
 * GET /api/chat
 * 
 * Retrieve chat history for a thread from Gateway.
 * 
 * Query params:
 *   - threadId: string (required)
 *   - limit: number (optional, default 50)
 *   - offset: number (optional, default 0)
 * 
 * Response:
 *   - messages: ChatMessage[]
 *   - thread: ChatThread
 *   - totalCount: number
 *   - hasMore: boolean
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const threadId = searchParams.get("threadId")
    const limit = searchParams.get("limit") ?? "50"
    const offset = searchParams.get("offset") ?? "0"

    if (!threadId) {
      return NextResponse.json({ error: "threadId required" }, { status: 400 })
    }

    const authToken = request.headers.get("Authorization") || `Bearer ${session.sessionId}`

    // Call Gateway: GET /api/v1/chat/history
    const gatewayResponse = await fetch(
      `${GATEWAY_URL}/api/v1/chat/history?threadId=${threadId}&limit=${limit}&offset=${offset}`,
      {
        method: "GET",
        headers: {
          "Authorization": authToken,
        },
      }
    )

    if (!gatewayResponse.ok) {
      const error = await gatewayResponse.json()
      return NextResponse.json(error, { status: gatewayResponse.status })
    }

    const data = await gatewayResponse.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[API /chat GET] Error:", error)
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Failed to fetch history" },
      { status: 500 }
    )
  }
}
