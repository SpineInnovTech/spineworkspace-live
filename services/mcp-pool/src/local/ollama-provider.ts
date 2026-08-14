/**
 * Local Ollama Provider for Customer Zero
 * 
 * Provides local LLM inference via Ollama for testing and development.
 * This provider is NOT for production use — Customer Zero only.
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
}

export class OllamaProvider {
  private baseUrl: string;
  private modelName: string;

  constructor(
    modelName: string = 'iw/spine-local',
    baseUrl: string = 'http://localhost:11434'
  ) {
    this.modelName = modelName;
    this.baseUrl = baseUrl;
  }

  async chat(
    messages: ChatMessage[],
    options: ChatOptions = {}
  ): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.modelName,
        messages,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.7,
          num_predict: options.maxTokens ?? 1024,
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama error: ${res.status} ${res.statusText}`);
    }

    const data: any = await res.json();
    return data.message?.content ?? '';
  }

  async health(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`);
      return res.ok;
    } catch {
      return false;
    }
  }

  async listModels(): Promise<string[]> {
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`);
      if (!res.ok) return [];
      const data: any = await res.json();
      return data.models?.map((m: any) => m.name) ?? [];
    } catch {
      return [];
    }
  }
}