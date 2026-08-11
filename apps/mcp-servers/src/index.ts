/**
 * MCP Servers on Cloudflare Workers
 *
 * Exposes all MCP servers (Claude, OpenAI, GitHub, Slack, PostgreSQL, etc.)
 * as Cloudflare Workers routes with integrated authentication, rate limiting,
 * caching, and error handling.
 */

import { Router } from "itty-router";
import { json, error } from "itty-router";
import { corsMiddleware } from "./middleware/cors";
import { authMiddleware } from "./middleware/auth";
import { rateLimitMiddleware } from "./middleware/rate-limit";
import { errorHandler } from "./middleware/error-handler";

// MCP Server handlers
import { claudeHandler } from "./handlers/claude";
import { openaiHandler } from "./handlers/openai";
import { githubHandler } from "./handlers/github";
import { slackHandler } from "./handlers/slack";
import { postgresHandler } from "./handlers/postgres";
import { braveSearchHandler } from "./handlers/brave-search";
import { playwrightHandler } from "./handlers/playwright";
import { sentryHandler } from "./handlers/sentry";
import { grafanaHandler } from "./handlers/grafana";

// Initialize router
const router = Router();

/**
 * Middleware stack
 */
router.use(corsMiddleware);
router.use(rateLimitMiddleware);
router.use(authMiddleware);

/**
 * Health check
 */
router.get("/health", () => {
  return json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

/**
 * MCP Servers Registry endpoint
 */
router.get("/registry", async (req, env) => {
  const cache = env.MCP_CACHE as KVNamespace;

  // Try cache first
  const cached = await cache.get("registry", { type: "json" });
  if (cached) return json(cached);

  const registry = {
    version: "1.0.0",
    servers: [
      {
        id: "claude",
        name: "Claude",
        endpoint: "https://mcp-claude.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-claude.integratewise.workers.dev/ws",
      },
      {
        id: "openai",
        name: "OpenAI",
        endpoint: "https://mcp-openai.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-openai.integratewise.workers.dev/ws",
      },
      {
        id: "github",
        name: "GitHub",
        endpoint: "https://mcp-github.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-github.integratewise.workers.dev/ws",
      },
      {
        id: "slack",
        name: "Slack",
        endpoint: "https://mcp-slack.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-slack.integratewise.workers.dev/ws",
      },
      {
        id: "postgres",
        name: "PostgreSQL",
        endpoint: "https://mcp-postgres.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-postgres.integratewise.workers.dev/ws",
      },
      {
        id: "brave-search",
        name: "Brave Search",
        endpoint: "https://mcp-brave-search.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-brave-search.integratewise.workers.dev/ws",
      },
      {
        id: "playwright",
        name: "Playwright",
        endpoint: "https://mcp-playwright.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-playwright.integratewise.workers.dev/ws",
      },
      {
        id: "sentry",
        name: "Sentry",
        endpoint: "https://mcp-sentry.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-sentry.integratewise.workers.dev/ws",
      },
      {
        id: "grafana",
        name: "Grafana",
        endpoint: "https://mcp-grafana.integratewise.workers.dev",
        wsEndpoint: "wss://mcp-grafana.integratewise.workers.dev/ws",
      },
    ],
  };

  // Cache for 1 hour
  await cache.put("registry", JSON.stringify(registry), { expirationTtl: 3600 });
  return json(registry);
});

/**
 * Claude MCP Server
 * POST /claude/message - Send message to Claude
 * GET /claude/models - List available models
 * WebSocket /claude/ws - Persistent connection
 */
router.post("/claude/message", claudeHandler);
router.get("/claude/models", async (req, env) => {
  return json([
    { id: "claude-3-5-sonnet-20241022", name: "Claude 3.5 Sonnet", context: 200000 },
    { id: "claude-3-opus-20250219", name: "Claude 3 Opus", context: 200000 },
    { id: "claude-3-haiku-20240307", name: "Claude 3 Haiku", context: 200000 },
  ]);
});

/**
 * OpenAI MCP Server
 * POST /openai/chat - Send chat completion
 * POST /openai/embed - Generate embeddings
 * GET /openai/models - List available models
 */
router.post("/openai/chat", openaiHandler);
router.post("/openai/embed", async (req, env) => {
  return json({ message: "OpenAI embeddings endpoint" });
});
router.get("/openai/models", async (req, env) => {
  return json([
    { id: "gpt-4o", name: "GPT-4o", context: 128000 },
    { id: "gpt-4-turbo", name: "GPT-4 Turbo", context: 128000 },
    { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo", context: 16385 },
  ]);
});

/**
 * GitHub MCP Server
 * POST /github/search - Search repositories or code
 * POST /github/issue - Create or update issues
 * GET /github/repos - List repositories
 */
router.post("/github/search", githubHandler);
router.post("/github/issue", async (req, env) => {
  return json({ message: "GitHub issue endpoint" });
});
router.get("/github/repos", async (req, env) => {
  return json({ message: "GitHub repos endpoint" });
});

/**
 * Slack MCP Server
 * POST /slack/message - Send message
 * POST /slack/channel - Create or list channels
 * POST /slack/workflow - Trigger workflow
 */
router.post("/slack/message", slackHandler);
router.post("/slack/channel", async (req, env) => {
  return json({ message: "Slack channel endpoint" });
});
router.post("/slack/workflow", async (req, env) => {
  return json({ message: "Slack workflow endpoint" });
});

/**
 * PostgreSQL MCP Server
 * POST /postgres/query - Execute query
 * POST /postgres/migrate - Run migrations
 * GET /postgres/schema - Get schema information
 */
router.post("/postgres/query", postgresHandler);
router.post("/postgres/migrate", async (req, env) => {
  return json({ message: "PostgreSQL migration endpoint" });
});
router.get("/postgres/schema", async (req, env) => {
  return json({ message: "PostgreSQL schema endpoint" });
});

/**
 * Brave Search MCP Server
 * POST /brave-search/web - Web search
 * POST /brave-search/news - News search
 */
router.post("/brave-search/web", braveSearchHandler);
router.post("/brave-search/news", async (req, env) => {
  return json({ message: "Brave news search endpoint" });
});

/**
 * Playwright MCP Server
 * POST /playwright/navigate - Navigate to URL
 * POST /playwright/screenshot - Take screenshot
 */
router.post("/playwright/navigate", playwrightHandler);
router.post("/playwright/screenshot", async (req, env) => {
  return json({ message: "Playwright screenshot endpoint" });
});

/**
 * Sentry MCP Server
 * GET /sentry/issues - Get issues
 * GET /sentry/events - Get events
 */
router.get("/sentry/issues", sentryHandler);
router.get("/sentry/events", async (req, env) => {
  return json({ message: "Sentry events endpoint" });
});

/**
 * Grafana MCP Server
 * GET /grafana/dashboards - List dashboards
 * POST /grafana/query - Query metrics
 */
router.get("/grafana/dashboards", grafanaHandler);
router.post("/grafana/query", async (req, env) => {
  return json({ message: "Grafana query endpoint" });
});

/**
 * 404 handler
 */
router.all("*", () => {
  return error(404, "Not Found");
});

/**
 * Error handling
 */
router.all("*", errorHandler);

/**
 * Cloudflare Worker handler
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return router.handle(request, env, ctx) as Promise<Response>;
  },

  async queue(batch: MessageBatch<MCPQueueMessage>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      console.log(`Processing MCP queue message: ${message.body.id}`);
      // Process async MCP requests
    }
  },
};

// Type definitions
interface Env {
  ENVIRONMENT: "production" | "staging" | "development";
  ANTHROPIC_API_KEY: string;
  OPENAI_API_KEY: string;
  GITHUB_TOKEN: string;
  SLACK_BOT_TOKEN: string;
  SLACK_SIGNING_SECRET: string;
  DATABASE_URL: string;
  BRAVE_SEARCH_API_KEY: string;
  SENTRY_AUTH_TOKEN: string;
  GRAFANA_API_TOKEN: string;
  MCP_CACHE: KVNamespace;
  MCP_STORAGE: R2Bucket;
  MCP_QUEUE: Queue;
}

interface MCPQueueMessage {
  id: string;
  type: string;
  payload: unknown;
}
