import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/clerk-auth"

interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

interface ChatRequest {
  messages: ChatMessage[]
  threadId: string
  userId: string
}

/**
 * POST /api/chat
 * 
 * Handles chat requests from the L1 Chat Shell.
 * 
 * Flow:
 * 1. Validate user session
 * 2. Query Spine for context (events, memory, entities)
 * 3. Route to appropriate AI model (Core Engine)
 * 4. Generate response with sources + actions
 * 5. Store in chat history
 * 6. Return to client
 */
export async function POST(request: NextRequest) {
  try {
    // Validate session
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body: ChatRequest = await request.json()
    const { messages, threadId, userId } = body

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "No messages provided" },
        { status: 400 }
      )
    }

    // Get the last user message
    const lastMessage = messages[messages.length - 1]
    if (lastMessage.role !== "user") {
      return NextResponse.json(
        { error: "Last message must be from user" },
        { status: 400 }
      )
    }

    // TODO: In production, this would:
    // 1. Query Spine for context events (GET /events?source=*)
    // 2. Get memory scopes (org/work/personal)
    // 3. Route through Core Engine AI Router
    // 4. Generate tasks if action is requested
    // 5. Return sources + suggested actions

    // For now, return a simulated response
    const response = {
      role: "assistant" as const,
      content: `I received your message: "${lastMessage.content}"\n\nIn production, I would:\n1. Query your Spine events\n2. Access memory scopes\n3. Route to appropriate AI model\n4. Return context-aware response\n5. Suggest actionable tasks`,
      sources: ["Spine Events", "Memory Scope: Org", "Task Engine"],
      actions: ["Create Task", "Update Memory", "Extract Insights"],
      metadata: {
        threadId,
        userId,
        model: "gpt-4o",
        latency: 1234,
        tokensUsed: 456,
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[API /chat] Error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * GET /api/chat
 * 
 * Retrieve chat history for a thread.
 * 
 * Query params:
 *   - threadId: string (required)
 *   - limit: number (optional, default 50)
 *   - offset: number (optional, default 0)
 */
export async function GET(request: NextRequest) {
  try {
    // Validate session
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const threadId = searchParams.get("threadId")
    const limit = parseInt(searchParams.get("limit") ?? "50")
    const offset = parseInt(searchParams.get("offset") ?? "0")

    if (!threadId) {
      return NextResponse.json(
        { error: "threadId required" },
        { status: 400 }
      )
    }

    // TODO: In production, fetch from database
    // const messages = await db.chatMessages.findMany({
    //   where: { threadId, userId: session.user.id },
    //   orderBy: { createdAt: "desc" },
    //   take: limit,
    //   skip: offset,
    // })

    return NextResponse.json({
      threadId,
      messages: [],
      total: 0,
      limit,
      offset,
    })
  } catch (error) {
    console.error("[API /chat] GET Error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
