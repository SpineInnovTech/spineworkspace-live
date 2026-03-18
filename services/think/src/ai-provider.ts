/**
 * AI Provider Abstraction Layer
 *
 * Wraps OpenRouter (which supports Claude, GPT, etc.) with a unified interface
 * for the Think service. Supports streaming and non-streaming completions.
 *
 * Uses OpenRouter as the routing layer, falling back to direct Anthropic/OpenAI
 * when specific API keys are available.
 */

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AICompletionOptions {
  model?: string;
  max_tokens?: number;
  temperature?: number;
  stream?: boolean;
}

export interface AICompletionResult {
  content: string;
  model: string;
  usage?: { prompt_tokens: number; completion_tokens: number };
}

export interface AIProviderConfig {
  openrouterApiKey?: string;
  openaiApiKey?: string;
  anthropicApiKey?: string;
  defaultModel?: string;
}

const DEFAULT_MODEL = "anthropic/claude-sonnet-4-20250514";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export class AIProvider {
  private config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    this.config = config;
  }

  get isConfigured(): boolean {
    return !!(
      this.config.openrouterApiKey ||
      this.config.openaiApiKey ||
      this.config.anthropicApiKey
    );
  }

  async complete(
    messages: AIMessage[],
    options?: AICompletionOptions
  ): Promise<AICompletionResult> {
    const model = options?.model || this.config.defaultModel || DEFAULT_MODEL;

    if (this.config.openrouterApiKey) {
      return this.completeViaOpenRouter(messages, model, options);
    }

    throw new Error("No AI provider configured. Set OPENROUTER_API_KEY.");
  }

  async *stream(messages: AIMessage[], options?: AICompletionOptions): AsyncGenerator<string> {
    const model = options?.model || this.config.defaultModel || DEFAULT_MODEL;

    if (this.config.openrouterApiKey) {
      yield* this.streamViaOpenRouter(messages, model, options);
      return;
    }

    throw new Error("No AI provider configured. Set OPENROUTER_API_KEY.");
  }

  private async completeViaOpenRouter(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): Promise<AICompletionResult> {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.openrouterApiKey}`,
        "HTTP-Referer": "https://integratewise.ai",
        "X-Title": "IntegrateWise",
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
    }

    const result = (await response.json()) as any;
    return {
      content: result.choices?.[0]?.message?.content || "",
      model: result.model || model,
      usage: result.usage,
    };
  }

  private async *streamViaOpenRouter(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): AsyncGenerator<string> {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.openrouterApiKey}`,
        "HTTP-Referer": "https://integratewise.ai",
        "X-Title": "IntegrateWise",
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        stream: true,
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter streaming error: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No response stream");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const dataStr = line.slice(5).trim();
        if (dataStr === "[DONE]") return;

        try {
          const event = JSON.parse(dataStr);
          const content = event.choices?.[0]?.delta?.content;
          if (content) yield content;
        } catch {
          // Skip malformed JSON lines
        }
      }
    }
  }
}

export function createAIProvider(env: {
  OPENROUTER_API_KEY?: string;
  OPENAI_API_KEY?: string;
}): AIProvider {
  return new AIProvider({
    openrouterApiKey: env.OPENROUTER_API_KEY,
    openaiApiKey: env.OPENAI_API_KEY,
    defaultModel: DEFAULT_MODEL,
  });
}
