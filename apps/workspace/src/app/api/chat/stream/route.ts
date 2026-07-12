/**
 * POST /api/chat/stream
 *
 * Streaming chat endpoint for the IntegrateWise Cognitive Twin.
 *
 * Architecture:
 *   Next.js (Vercel) → CF Intelligence Worker → CF Workers AI
 *
 * Uses AI SDK v5 `streamText` with a custom OpenAI-compatible provider
 * (`@ai-sdk/openai` createOpenAI) pointed at the CF Gateway's
 * /v1/chat/completions endpoint, which runs CF Workers AI on the edge.
 *
 * CF Models used (via intelligence worker tier routing):
 *   balanced → @cf/meta/llama-3.3-70b-instruct-fp8-fast  (default)
 *   fast     → @cf/meta/llama-3.1-8b-instruct
 *   critical → @cf/deepseek-ai/deepseek-r1-distill-qwen-32b
 */

import { createOpenAI } from "@ai-sdk/openai"
import { streamText } from "ai"
import { getSession } from "@/lib/clerk-auth"

const INTELLIGENCE_URL =
  process.env.INTELLIGENCE_URL ||
  process.env.GATEWAY_URL ||
  "https://integratewise-gateway.workers.dev"

/**
 * CF model IDs passed through the intelligence /v1/chat/completions route.
 * These are accepted verbatim when they start with "@cf/".
 */
const CF_MODELS = {
  balanced: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  fast: "@cf/meta/llama-3.1-8b-instruct",
  reasoning: "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
  function: "@cf/mistral/mistral-nemo-instruct-2407",
  code: "@cf/qwen/qwen2.5-coder-32b-instruct",
} as const

export async function POST(req: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 })
    }

    const { messages, tier = "balanced", system } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages array required" }), { status: 400 })
    }

    // Select CF model by tier
    const cfModel = CF_MODELS[tier as keyof typeof CF_MODELS] ?? CF_MODELS.balanced

    // Create an OpenAI-compatible provider pointing at the CF intelligence worker.
    // The worker's /v1/chat/completions endpoint accepts @cf/ model IDs and returns
    // OpenAI-compatible streaming SSE (when stream: true is passed).
    const cfProvider = createOpenAI({
      baseURL: `${INTELLIGENCE_URL}/v1`,
      // No API key needed — authentication is handled by the worker via x-tenant-id.
      // Pass a placeholder to satisfy the provider's required apiKey check.
      apiKey: "cf-workers-ai",
      headers: {
        "x-tenant-id": session.user?.id || "default",
        "x-user-id": session.user?.id || "anonymous",
      },
    })

    // IntegrateWise Twin system prompt — consistent with TWIN_SYSTEM_PROMPT_BASE
    const twinSystemPrompt =
      system ||
      `You are the IntegrateWise Cognitive Twin — the adaptive personal AI for this user.
You synthesize context, propose actions, reason over data, and maintain operational continuity.
You ground every response in retrieved Spine data when available.
Be concise, strategic, and actionable. Surface relevant patterns and suggest next steps.`

    const result = streamText({
      model: cfProvider(cfModel),
      system: twinSystemPrompt,
      messages,
      maxOutputTokens: 1500,
    })

    // Return as AI SDK v5 UI message stream (compatible with useChat)
    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error("[/api/chat/stream] Error:", error)
    return new Response(
      JSON.stringify({ error: "Failed to stream response", detail: String(error) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
}
