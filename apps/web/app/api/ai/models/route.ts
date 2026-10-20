import { NextResponse } from "next/server";
import type { ModelRoute } from "@spineworkspace/contracts/infrastructure";

export async function GET() {
  const now = new Date().toISOString();
  const routes: ModelRoute[] = [];

  // 1. Anthropic (Claude)
  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    routes.push({
      route_id: "anthropic:claude-3-7-sonnet",
      model_id: "claude-3-7-sonnet-20250219",
      provider_id: "anthropic",
      driver_type: "anthropic",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 200000,
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
    routes.push({
      route_id: "anthropic:claude-3-5-haiku",
      model_id: "claude-3-5-haiku-20241022",
      provider_id: "anthropic",
      driver_type: "anthropic",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "tools"],
      tier_class: "fast",
      context_window: 200000,
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  // 2. OpenAI (GPT-4o, GPT-4o-mini)
  if (process.env.OPENAI_API_KEY?.trim()) {
    routes.push({
      route_id: "openai:gpt-4o",
      model_id: "gpt-4o",
      provider_id: "openai",
      driver_type: "openai",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 128000,
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
    routes.push({
      route_id: "openai:gpt-4o-mini",
      model_id: "gpt-4o-mini",
      provider_id: "openai",
      driver_type: "openai",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "vision", "tools"],
      tier_class: "fast",
      context_window: 128000,
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  // 3. Google Gemini
  if (process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    routes.push({
      route_id: "google:gemini-2.5-flash",
      model_id: "gemini-2.5-flash",
      provider_id: "google",
      driver_type: "google",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "fast",
      context_window: 1000000,
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  // 4. DeepSeek
  if (process.env.DEEPSEEK_API_KEY?.trim()) {
    routes.push({
      route_id: "deepseek:deepseek-r1",
      model_id: "deepseek-reasoner",
      provider_id: "deepseek",
      driver_type: "openai-compatible",
      base_url: "https://api.deepseek.com",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "reasoning"],
      tier_class: "frontier",
      context_window: 64000,
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  // 5. OpenRouter (Platform Free / Fallback pool)
  if (process.env.OPENROUTER_API_KEY?.trim()) {
    routes.push({
      route_id: "openrouter:free",
      model_id: "meta-llama/llama-3.3-70b-instruct:free",
      provider_id: "openrouter",
      driver_type: "openai-compatible",
      base_url: "https://openrouter.ai/api/v1",
      source_kind: "platform_free",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "tools"],
      tier_class: "free",
      context_window: 128000,
      observed_at: now,
      discovered_via: "provider_catalog",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  // 6. Local / Ollama (if configured or local host detected)
  if (process.env.OLLAMA_BASE_URL?.trim()) {
    routes.push({
      route_id: "ollama:local",
      model_id: process.env.OLLAMA_MODEL || "llama3.2",
      provider_id: "ollama",
      driver_type: "openai-compatible",
      base_url: process.env.OLLAMA_BASE_URL.trim(),
      source_kind: "host",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding"],
      tier_class: "fast",
      context_window: 32000,
      observed_at: now,
      discovered_via: "host_report",
      attestation_level: "self_reported",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  // If no external keys are present, provide platform gateway fallback descriptor
  if (routes.length === 0) {
    routes.push({
      route_id: "platform:gateway-default",
      model_id: "platform-default-model",
      provider_id: "platform",
      driver_type: "openai-compatible",
      source_kind: "platform_free",
      execution_mode: "direct_inference",
      capabilities: ["chat"],
      tier_class: "fast",
      context_window: 32000,
      observed_at: now,
      discovered_via: "curated",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  return NextResponse.json({
    models: routes,
    count: routes.length,
    timestamp: now,
  });
}
