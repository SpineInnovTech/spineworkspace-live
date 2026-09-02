/**
 * Local LLM Chat Tool for Customer Zero MCP Pool
 *
 * Exposes local Ollama inference as an MCP tool.
 * This is for Customer Zero testing only — not for production.
 */

import { OllamaProvider } from "./ollama-provider";

const provider = new OllamaProvider();

export const localLlmChatTool = {
  name: "local_llm_chat",
  description: "Chat with a local LLM via Ollama. For Customer Zero testing only.",
  inputSchema: {
    type: "object",
    properties: {
      prompt: {
        type: "string",
        description: "The user prompt to send to the local LLM",
      },
      systemPrompt: {
        type: "string",
        description: "Optional system prompt to set context",
      },
      temperature: {
        type: "number",
        description: "Temperature for generation (0-1). Default: 0.7",
      },
      maxTokens: {
        type: "number",
        description: "Maximum tokens to generate. Default: 1024",
      },
    },
    required: ["prompt"],
  },
  handler: async (args: {
    prompt: string;
    systemPrompt?: string;
    temperature?: number;
    maxTokens?: number;
  }) => {
    const messages = [];

    if (args.systemPrompt) {
      messages.push({ role: "system" as const, content: args.systemPrompt });
    }

    messages.push({ role: "user" as const, content: args.prompt });

    const reply = await provider.chat(messages, {
      temperature: args.temperature,
      maxTokens: args.maxTokens,
    });

    return {
      reply,
      model: "iw/spine-local",
      provider: "ollama",
    };
  },
};

export const localLlmHealthTool = {
  name: "local_llm_health",
  description: "Check health of local Ollama instance",
  inputSchema: {
    type: "object",
    properties: {},
  },
  handler: async () => {
    const healthy = await provider.health();
    const models = await provider.listModels();

    return {
      healthy,
      models,
      baseUrl: "http://localhost:11434",
    };
  },
};
