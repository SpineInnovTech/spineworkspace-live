import type {
  ModelGateway,
  ModelRequest,
  ModelResponse,
  ModelResponseSource,
} from "@spineworkspace/contracts/infrastructure";

/** Minimal Workers AI surface — no `Ai` type from workers-types in contracts. */
export interface CloudflareAiBinding {
  run(model: string, inputs: Record<string, unknown>): Promise<unknown>;
}

export interface AiSearchBinding {
  search(
    query: string,
    options: { limit?: number; includeVectors?: boolean }
  ): Promise<{ results?: Array<{ text?: string; score?: number; metadata?: Record<string, unknown> }> }>;
}

export interface CloudflareModelGatewayConfig {
  ai: CloudflareAiBinding;
  openRouterApiKey: string;
  aiGatewayId?: string;
  aiGatewayAccountId?: string;
  aiSearch?: AiSearchBinding;
}

async function augmentWithRetrieval(
  request: ModelRequest,
  config: CloudflareModelGatewayConfig
): Promise<{ prompt: string; sources: ModelResponseSource[] }> {
  let prompt = request.prompt;
  const sources: ModelResponseSource[] = [];

  if (request.useRetrieval && config.aiSearch) {
    try {
      const searchResult = await config.aiSearch.search(request.prompt, {
        limit: 5,
        includeVectors: false,
      });
      if (searchResult?.results?.length) {
        for (const r of searchResult.results) {
          sources.push({
            title: (r.metadata?.title as string) || "Untitled",
            url: r.metadata?.url as string | undefined,
            score: r.score,
          });
        }
        const ragContext = searchResult.results.map((r) => r.text ?? "").join("\n\n");
        prompt = `Context from knowledge base:\n${ragContext}\n\nQuestion: ${request.prompt}`;
      }
    } catch (err) {
      console.error("[CloudflareModelGateway] retrieval failed:", err);
    }
  }

  return { prompt, sources };
}

async function callWorkersAI(
  request: ModelRequest,
  config: CloudflareModelGatewayConfig,
  prompt: string
): Promise<ModelResponse> {
  const messages = [
    ...(request.systemPrompt ? [{ role: "system" as const, content: request.systemPrompt }] : []),
    { role: "user" as const, content: prompt },
  ];

  const response = await config.ai.run("@cf/meta/llama-3.1-8b-instruct", {
    messages,
    max_tokens: request.maxTokens || 500,
    temperature: request.temperature || 0.7,
  });

  return {
    content: (response as { response?: string }).response || String(response),
    model: "@cf/meta/llama-3.1-8b-instruct",
    cached: false,
    provider: "workers-ai",
    cost: 0,
  };
}

async function callOpenRouter(
  request: ModelRequest,
  config: CloudflareModelGatewayConfig,
  model: string,
  prompt: string
): Promise<ModelResponse> {
  const messages = [
    ...(request.systemPrompt ? [{ role: "system" as const, content: request.systemPrompt }] : []),
    { role: "user" as const, content: prompt },
  ];

  const gatewayId = config.aiGatewayId?.trim();
  const accountId = config.aiGatewayAccountId?.trim();
  if (!gatewayId || !accountId) {
    throw new Error(
      "AI Gateway routing requires aiGatewayId and aiGatewayAccountId (no embedded infrastructure defaults)"
    );
  }
  if (!config.openRouterApiKey?.trim()) {
    throw new Error("OpenRouter route requires openRouterApiKey");
  }
  const gatewayUrl = `https://gateway.ai.cloudflare.com/v1/${accountId}/${gatewayId}/openrouter`;

  const response = await fetch(`${gatewayUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.openRouterApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: request.maxTokens || 500,
      temperature: request.temperature || 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter failed: ${response.status} ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>;
    model: string;
    cached?: boolean;
  };

  return {
    content: data.choices[0].message.content,
    model: data.model,
    cached: data.cached || false,
    provider: "openrouter",
    cost: 0,
  };
}

export function createCloudflareModelGateway(config: CloudflareModelGatewayConfig): ModelGateway {
  return {
    async generate(request: ModelRequest): Promise<ModelResponse> {
      const tier = request.tier || "fast";
      const { prompt, sources } = await augmentWithRetrieval(request, config);
      const withSources = (r: ModelResponse): ModelResponse =>
        sources.length ? { ...r, sources } : r;

      try {
        switch (tier) {
          case "balanced":
            return withSources(
              await callOpenRouter(request, config, "openai/gpt-oss-120b:free", prompt)
            );
          case "critical":
            return withSources(
              await callOpenRouter(request, config, "openai/gpt-oss-120b:free", prompt)
            );
          case "fast":
          default:
            return withSources(await callWorkersAI(request, config, prompt));
        }
      } catch (error) {
        console.error(`[CloudflareModelGateway] ${tier} tier failed:`, error);
        if (tier === "critical" || tier === "balanced") {
          try {
            return withSources(
              await callOpenRouter(request, config, "openai/gpt-oss-120b:free", prompt)
            );
          } catch {
            return withSources(await callWorkersAI(request, config, prompt));
          }
        }
        throw error;
      }
    },
  };
}
