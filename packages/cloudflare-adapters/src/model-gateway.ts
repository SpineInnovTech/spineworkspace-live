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
  openRouterApiKey?: string;
  openaiApiKey?: string;
  xaiApiKey?: string;
  googleApiKey?: string;
  anthropicApiKey?: string;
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

async function callConnectedHost(
  request: ModelRequest,
  config: CloudflareModelGatewayConfig,
  prompt: string
): Promise<ModelResponse> {
  const candidates: Array<{ provider: string; model: string; url: string; key: string }> = [];

  // 1. ChatGPT takes charge first when connected
  if (config.openaiApiKey?.trim()) {
    candidates.push({
      provider: "openai",
      model: "gpt-4o",
      url: "https://api.openai.com/v1/chat/completions",
      key: config.openaiApiKey.trim(),
    });
  }
  // 2. Grok takes charge when ChatGPT limits are exhausted
  if (config.xaiApiKey?.trim()) {
    candidates.push({
      provider: "xai",
      model: "grok-2",
      url: "https://api.x.ai/v1/chat/completions",
      key: config.xaiApiKey.trim(),
    });
  }
  // 3. Google Gemini takes charge
  if (config.googleApiKey?.trim()) {
    candidates.push({
      provider: "google",
      model: "gemini-1.5-flash",
      url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      key: config.googleApiKey.trim(),
    });
  }

  const messages = [
    ...(request.systemPrompt ? [{ role: "system" as const, content: request.systemPrompt }] : []),
    { role: "user" as const, content: prompt },
  ];

  let lastError: unknown = null;
  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    try {
      const response = await fetch(cand.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cand.key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: cand.model,
          messages,
          max_tokens: request.maxTokens || 500,
          temperature: request.temperature || 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`${cand.provider} HTTP ${response.status}: ${await response.text()}`);
      }

      const data = (await response.json()) as {
        choices: Array<{ message: { content: string } }>;
        model: string;
      };

      return {
        content: data.choices[0].message.content,
        model: data.model || cand.model,
        cached: false,
        provider: cand.provider,
        cost: 0,
      };
    } catch (err) {
      lastError = err;
      console.warn(`[CloudflareModelGateway] Host ${cand.provider} limits exhausted or error:`, err);
      continue;
    }
  }

  if (config.openRouterApiKey?.trim()) {
    return await callOpenRouter(request, config, "openrouter/free", prompt);
  }

  if (lastError) throw lastError;
  return await callWorkersAI(request, config, prompt);
}

export function createCloudflareModelGateway(config: CloudflareModelGatewayConfig): ModelGateway {
  return {
    async generate(request: ModelRequest): Promise<ModelResponse> {
      const tier = request.tier || "fast";
      const { prompt, sources } = await augmentWithRetrieval(request, config);
      const withSources = (r: ModelResponse): ModelResponse =>
        sources.length ? { ...r, sources } : r;

      try {
        // Host-First: If host models are connected (ChatGPT / Grok / Google), they take charge!
        if (config.openaiApiKey || config.xaiApiKey || config.googleApiKey) {
          return withSources(await callConnectedHost(request, config, prompt));
        }

        switch (tier) {
          case "balanced":
          case "critical":
            if (config.openRouterApiKey?.trim()) {
              return withSources(
                await callOpenRouter(request, config, "openrouter/free", prompt)
              );
            }
            return withSources(await callWorkersAI(request, config, prompt));
          case "fast":
          default:
            if (config.openRouterApiKey?.trim()) {
              return withSources(
                await callOpenRouter(request, config, "openrouter/free", prompt)
              );
            }
            return withSources(await callWorkersAI(request, config, prompt));
        }
      } catch (error) {
        console.error(`[CloudflareModelGateway] ${tier} tier failed, falling back:`, error);
        return withSources(await callWorkersAI(request, config, prompt));
      }
    },
  };
}
