/**
 * AI Router — Cloudflare Workers AI only.
 *
 * All inference runs via the Workers AI binding (env.AI).
 * No OpenRouter. No external providers.
 *
 * Tier routing:
 *   fast     → @cf/meta/llama-3.1-8b-instruct          (low latency, signal triage)
 *   balanced → @cf/meta/llama-3.3-70b-instruct-fp8-fast (primary reasoning)
 *   critical → @cf/deepseek-ai/deepseek-r1-distill-qwen-32b (structured deliberation)
 *
 * All requests can optionally pass through Cloudflare AI Gateway for
 * caching, rate limiting, and analytics (when AI_GATEWAY_ID is set).
 */

export interface AIRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  tier?: "fast" | "balanced" | "critical";
  useRAG?: boolean;
}

export interface AIResponse {
  content: string;
  model: string;
  cached: boolean;
  provider: "workers-ai";
  cost: 0;
  sources?: Array<{ title: string; url?: string; score?: number }>;
}

interface Env {
  AI: Ai;
  AI_GATEWAY_ID?: string;
  AI_SEARCH?: any;
}

/** CF Workers AI model assigned to each tier */
const TIER_MODELS: Record<NonNullable<AIRequest["tier"]>, string> = {
  fast: "@cf/meta/llama-3.1-8b-instruct",
  balanced: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  critical: "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
};

/**
 * Route AI requests through the optimal CF Workers AI tier.
 */
export async function routeAI(request: AIRequest, env: Env): Promise<AIResponse> {
  const tier = request.tier || "fast";

  // RAG: retrieve context from AI Search when available
  let sources: Array<{ title: string; url?: string; score?: number }> = [];

  if (request.useRAG && env.AI_SEARCH) {
    try {
      const searchResult = await env.AI_SEARCH.search(request.prompt, {
        limit: 5,
        includeVectors: false,
      });

      if (searchResult?.results) {
        sources = searchResult.results.map((r: any) => ({
          title: r.metadata?.title || "Untitled",
          url: r.metadata?.url,
          score: r.score,
        }));

        const ragContext = searchResult.results.map((r: any) => r.text).join("\n\n");
        request.prompt = `Context from knowledge base:\n${ragContext}\n\nQuestion: ${request.prompt}`;
      }
    } catch (ragError) {
      console.error("[AI Router] RAG search failed:", ragError);
    }
  }

  const model = TIER_MODELS[tier] ?? TIER_MODELS.balanced;

  try {
    const response = await callWorkersAI(request, env, model);
    return { ...response, sources: sources.length > 0 ? sources : undefined };
  } catch (primaryError) {
    console.error(`[AI Router] ${tier} (${model}) failed:`, primaryError);

    // Degrade: critical → balanced → fast
    if (tier === "critical") {
      try {
        const r = await callWorkersAI(request, env, TIER_MODELS.balanced);
        return { ...r, sources: sources.length > 0 ? sources : undefined };
      } catch {}
    }
    if (tier !== "fast") {
      const r = await callWorkersAI(request, env, TIER_MODELS.fast);
      return { ...r, sources: sources.length > 0 ? sources : undefined };
    }

    throw primaryError;
  }
}

/**
 * Core Workers AI inference call.
 */
async function callWorkersAI(request: AIRequest, env: Env, model: string): Promise<AIResponse> {
  const messages = [
    ...(request.systemPrompt ? [{ role: "system" as const, content: request.systemPrompt }] : []),
    { role: "user" as const, content: request.prompt },
  ];

  const response = await env.AI.run(model as keyof AiModels, {
    messages,
    max_tokens: request.maxTokens ?? 500,
  });

  return {
    content: (response as { response?: string }).response || String(response),
    model,
    cached: false,
    provider: "workers-ai",
    cost: 0,
  };
}

/**
 * Preset prompts for common intelligence tasks.
 */
export const AIPrompts = {
  morningBrief: (signals: number, tasks: number) => ({
    systemPrompt: "You are a system status monitor. Generate concise, actionable summaries.",
    prompt: `Generate a morning brief (3 sentences):
- System health status
- ${signals} pending signals requiring attention
- ${tasks} tasks in the queue
Focus on what needs immediate action.`,
    maxTokens: 300,
    tier: "fast" as const,
  }),

  signalAnalysis: (signal: unknown) => ({
    systemPrompt: "You are a signal analyzer. Evaluate urgency, impact, and recommended actions.",
    prompt: `Analyze this signal and provide: severity (low/medium/high/critical), impact assessment, recommended action, and confidence level.\n\nSignal: ${JSON.stringify(signal)}`,
    maxTokens: 500,
    tier: "balanced" as const,
  }),

  criticalDecision: (context: unknown) => ({
    systemPrompt:
      "You are a decision support system. Use deliberation to evaluate options carefully.",
    prompt: `Critical decision required. Context: ${JSON.stringify(context)}\n\nProvide: recommended action, risks, alternatives, and confidence level.`,
    maxTokens: 1000,
    tier: "critical" as const,
  }),
};
