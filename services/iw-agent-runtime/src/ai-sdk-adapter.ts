/**
 * AI SDK execution substrate for IntegrateWise.
 *
 * Boundaries:
 * - AI SDK = agent execution, model abstraction, tool orchestration, streaming.
 * - IntegrateWise = Spine, governance, connectors, approvals, audit, memory.
 *
 * This adapter is intentionally minimal: it wraps the smallest set of AI SDK
 * primitives needed by the Twin runtime and keeps all operational truth inside
 * IntegrateWise services.
 */

export interface AIProviderConfig {
  baseURL?: string;
  apiKey?: string;
  defaultModelId?: string;
}

export interface ModelMessageLike {
  role: "system" | "user" | "assistant";
  content: string;
}

/** Minimal provider callable signature used by the AI SDK execution substrate. */
export type AISDKProvider = (modelId: string) => {
  generateText: (..._args: any[]) => Promise<any>;
  streamText: (..._args: any[]) => Promise<any>;
};

export interface AISDKAdapterOptions {
  provider: AISDKProvider;
  modelId?: string;
  systemPrompt?: string;
}

export class AISDKAdapter {
  private readonly modelId: string;

  constructor(private readonly options: AISDKAdapterOptions) {
    this.modelId = options.modelId || "openai/gpt-4o";
  }

  async complete(_messages: ModelMessageLike[], _systemPrompt?: string): Promise<string> {
    throw new Error(
      "AI SDK runtime adapter is not wired in this build. Install `ai` and `@ai-sdk/openai`, then remove the diagnostic guard."
    );
  }
}

export function createOpenAICompatibleProvider(_config: AIProviderConfig = {}): AISDKProvider {
  return (modelId: string) => ({
    generateText: async () => ({ text: `[stub] no provider wired for ${modelId}` }),
    streamText: async () => ({ textStream: async function* () {} }),
  });
}
