/**
 * Model routing — observability, tiers, and retrieval at the adapter layer.
 */

export type ModelTier = "fast" | "balanced" | "critical";

export interface ModelRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  tier?: ModelTier;
  /** When true, adapter may attach retrieval context (Vectorize / AI Search). */
  useRetrieval?: boolean;
  metadata?: Record<string, string>;
}

export interface ModelResponseSource {
  title: string;
  url?: string;
  score?: number;
}

export interface ModelResponse {
  content: string;
  model: string;
  cached: boolean;
  provider: string;
  cost: number;
  sources?: ModelResponseSource[];
}

export interface ModelChunk {
  content: string;
  done?: boolean;
}

export interface ModelGateway {
  generate(request: ModelRequest): Promise<ModelResponse>;
  stream?(request: ModelRequest): AsyncIterable<ModelChunk>;
}
