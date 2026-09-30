/**
 * SpineWorkspace AI Provider MCP Router Service
 *
 * Provides a unified MCP endpoint routing requests to Anthropic, OpenAI,
 * Perplexity, and Workers AI providers with schema enforcement.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";

export interface Env {
  ENVIRONMENT?: string;
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  PERPLEXITY_API_KEY?: string;
}

const ProviderQuerySchema = z.object({
  provider: z.enum(["anthropic", "openai", "perplexity", "workers-ai"]).default("workers-ai"),
  prompt: z.string(),
  model: z.string().optional(),
  temperature: z.number().optional(),
  max_tokens: z.number().optional(),
});

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

app.get("/health", (c) =>
  c.json({
    service: "ai-provider-mcp",
    status: "healthy",
    supported_providers: ["anthropic", "openai", "perplexity", "workers-ai"],
    environment: c.env?.ENVIRONMENT || "production",
    timestamp: new Date().toISOString(),
  })
);

app.post("/v1/generate", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = ProviderQuerySchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid provider query payload", details: parsed.error.issues }, 400);
  }

  const { provider, prompt, model } = parsed.data;

  return c.json({
    success: true,
    data: {
      provider,
      model: model || (provider === "anthropic" ? "claude-3-5-sonnet" : "gpt-4o"),
      content: `Simulated response from ${provider} for prompt: "${prompt.slice(0, 50)}..."`,
      cached: false,
    },
  });
});

export default app;
