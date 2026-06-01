/**
 * AI Provider Abstraction Layer
 * 
 * Supports multiple providers:
 * - Xiaomi MiMo (Singapore subscription)
 * - OpenRouter (fallback)
 * - Anthropic (direct)
 * - OpenAI (direct)
 * 
 * Routes to the best available provider based on config.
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
  // Xiaomi MiMo (Singapore)
  xiaomiApiKey?: string;
  xiaomiEndpoint?: string;
  
  // OpenRouter (fallback)
  openrouterApiKey?: string;
  
  // Direct providers
  openaiApiKey?: string;
  anthropicApiKey?: string;
  
  // Default
  defaultModel?: string;
  defaultProvider?: 'xiaomi' | 'openrouter' | 'openai' | 'anthropic';
}

// ─── Provider URLs ──────────────────────────────────────────────────────────

const PROVIDER_URLS = {
  xiaomi: 'https://api.xiaomi.com/v1/chat/completions',  // Singapore endpoint
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  openai: 'https://api.openai.com/v1/chat/completions',
  anthropic: 'https://api.anthropic.com/v1/messages',
};

// ─── Default Models ─────────────────────────────────────────────────────────

const DEFAULT_MODELS = {
  xiaomi: 'mimo-v2.5-pro',
  openrouter: 'anthropic/claude-sonnet-4-20250514',
  openai: 'gpt-4o',
  anthropic: 'claude-sonnet-4-20250514',
};

// ─── AI Provider ────────────────────────────────────────────────────────────

export class AIProvider {
  private config: AIProviderConfig;
  private activeProvider: string;

  constructor(config: AIProviderConfig) {
    this.config = config;
    this.activeProvider = config.defaultProvider || this.detectProvider();
  }

  /**
   * Detect which provider is available
   */
  private detectProvider(): string {
    if (this.config.xiaomiApiKey) return 'xiaomi';
    if (this.config.openrouterApiKey) return 'openrouter';
    if (this.config.openaiApiKey) return 'openai';
    if (this.config.anthropicApiKey) return 'anthropic';
    throw new Error('No AI provider configured');
  }

  /**
   * Check if provider is configured
   */
  get isConfigured(): boolean {
    return !!(
      this.config.xiaomiApiKey ||
      this.config.openrouterApiKey ||
      this.config.openaiApiKey ||
      this.config.anthropicApiKey
    );
  }

  /**
   * Get active provider name
   */
  get provider(): string {
    return this.activeProvider;
  }

  /**
   * Switch provider
   */
  switchProvider(provider: 'xiaomi' | 'openrouter' | 'openai' | 'anthropic'): void {
    this.activeProvider = provider;
  }

  /**
   * Complete a chat request
   */
  async complete(
    messages: AIMessage[],
    options?: AICompletionOptions
  ): Promise<AICompletionResult> {
    const model = options?.model || this.config.defaultModel || DEFAULT_MODELS[this.activeProvider as keyof typeof DEFAULT_MODELS];

    switch (this.activeProvider) {
      case 'xiaomi':
        return this.completeViaXiaomi(messages, model, options);
      case 'openrouter':
        return this.completeViaOpenRouter(messages, model, options);
      case 'openai':
        return this.completeViaOpenAI(messages, model, options);
      case 'anthropic':
        return this.completeViaAnthropic(messages, model, options);
      default:
        throw new Error(`Unknown provider: ${this.activeProvider}`);
    }
  }

  /**
   * Stream a chat request
   */
  async *stream(messages: AIMessage[], options?: AICompletionOptions): AsyncGenerator<string> {
    const model = options?.model || this.config.defaultModel || DEFAULT_MODELS[this.activeProvider as keyof typeof DEFAULT_MODELS];

    switch (this.activeProvider) {
      case 'xiaomi':
        yield* this.streamViaXiaomi(messages, model, options);
        return;
      case 'openrouter':
        yield* this.streamViaOpenRouter(messages, model, options);
        return;
      case 'openai':
        yield* this.streamViaOpenAI(messages, model, options);
        return;
      case 'anthropic':
        yield* this.streamViaAnthropic(messages, model, options);
        return;
      default:
        throw new Error(`Unknown provider: ${this.activeProvider}`);
    }
  }

  // ─── Xiaomi MiMo Provider ─────────────────────────────────────────────

  private async completeViaXiaomi(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): Promise<AICompletionResult> {
    const endpoint = this.config.xiaomiEndpoint || PROVIDER_URLS.xiaomi;
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.xiaomiApiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`Xiaomi API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json() as any;
    return {
      content: result.choices[0].message.content,
      model: result.model || model,
      usage: result.usage,
    };
  }

  private async *streamViaXiaomi(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): AsyncGenerator<string> {
    const endpoint = this.config.xiaomiEndpoint || PROVIDER_URLS.xiaomi;
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.xiaomiApiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Xiaomi API error: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
          try {
            const data = JSON.parse(line.slice(6));
            const content = data.choices[0]?.delta?.content;
            if (content) yield content;
          } catch {}
        }
      }
    }
  }

  // ─── OpenRouter Provider ──────────────────────────────────────────────

  private async completeViaOpenRouter(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): Promise<AICompletionResult> {
    const response = await fetch(PROVIDER_URLS.openrouter, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.openrouterApiKey}`,
        'HTTP-Referer': 'https://integratewise.ai',
        'X-Title': 'IntegrateWise',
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

    const result = await response.json() as any;
    return {
      content: result.choices[0].message.content,
      model: result.model || model,
      usage: result.usage,
    };
  }

  private async *streamViaOpenRouter(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): AsyncGenerator<string> {
    const response = await fetch(PROVIDER_URLS.openrouter, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.openrouterApiKey}`,
        'HTTP-Referer': 'https://integratewise.ai',
        'X-Title': 'IntegrateWise',
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
          try {
            const data = JSON.parse(line.slice(6));
            const content = data.choices[0]?.delta?.content;
            if (content) yield content;
          } catch {}
        }
      }
    }
  }

  // ─── OpenAI Provider ──────────────────────────────────────────────────

  private async completeViaOpenAI(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): Promise<AICompletionResult> {
    const response = await fetch(PROVIDER_URLS.openai, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.openaiApiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json() as any;
    return {
      content: result.choices[0].message.content,
      model: result.model || model,
      usage: result.usage,
    };
  }

  private async *streamViaOpenAI(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): AsyncGenerator<string> {
    const response = await fetch(PROVIDER_URLS.openai, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.openaiApiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
          try {
            const data = JSON.parse(line.slice(6));
            const content = data.choices[0]?.delta?.content;
            if (content) yield content;
          } catch {}
        }
      }
    }
  }

  // ─── Anthropic Provider ───────────────────────────────────────────────

  private async completeViaAnthropic(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): Promise<AICompletionResult> {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const response = await fetch(PROVIDER_URLS.anthropic, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.anthropicApiKey || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        system: systemMessage?.content,
        messages: userMessages.map(m => ({ role: m.role, content: m.content })),
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json() as any;
    return {
      content: result.content[0].text,
      model: result.model || model,
      usage: result.usage,
    };
  }

  private async *streamViaAnthropic(
    messages: AIMessage[],
    model: string,
    options?: AICompletionOptions
  ): AsyncGenerator<string> {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const response = await fetch(PROVIDER_URLS.anthropic, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.anthropicApiKey || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: options?.max_tokens || 4096,
        temperature: options?.temperature,
        system: systemMessage?.content,
        messages: userMessages.map(m => ({ role: m.role, content: m.content })),
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
          try {
            const data = JSON.parse(line.slice(6));
            const content = data.content_block?.text || data.delta?.text;
            if (content) yield content;
          } catch {}
        }
      }
    }
  }
}
