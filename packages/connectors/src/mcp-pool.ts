/**
 * MCP Pool Connector — canonical pool manifest for IntegrateWise.
 *
 * This is the single source of truth for which MCP servers are published for
 * each environment/tenant profile. Consuming apps (platform, web, agents) import
 * the typed helpers here instead of maintaining their own server lists.
 *
 * Two profiles are pre-published:
 *   - "dev"           — local development (paths point to the monorepo)
 *   - "customer-zero" — iw-customer-zero tenant on production
 *
 * Transport shapes mirror the MCP client config spec:
 *   - stdio  : { command, args, env? }
 *   - http   : { url, auth?, transport? }
 */

// ─── Transport types ──────────────────────────────────────────────────────────

export interface StdioTransport {
  type: "stdio";
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export interface HttpTransport {
  type: "http";
  url: string;
  auth?: "oauth" | "bearer" | "none";
  transport?: "http" | "sse";
}

export type McpTransport = StdioTransport | HttpTransport;

// ─── Server entry ─────────────────────────────────────────────────────────────

export type McpServerCategory =
  | "integratewise"   // First-party IW servers
  | "cloudflare"      // Cloudflare platform services
  | "devtools"        // Engineering / developer tooling
  | "productivity"    // Workspace / knowledge
  | "crm"             // CRM / sales
  | "data"            // Data, search, analytics
  | "infra"           // Infrastructure / monitoring
  | "utility";        // General-purpose utilities

export interface McpServer {
  id: string;
  name: string;
  description: string;
  category: McpServerCategory;
  transport: McpTransport;
  /** false = present in manifest but switched off */
  enabled: boolean;
  /** tenant profiles this entry applies to (undefined = all) */
  profiles?: Array<"dev" | "customer-zero">;
  tags?: string[];
}

// ─── Pool manifest ────────────────────────────────────────────────────────────

export interface McpPoolManifest {
  version: "1.0";
  publishedAt: string;
  tenantId: string;
  organizationId: string;
  profile: "dev" | "customer-zero";
  servers: McpServer[];
}

// ─── IW bridge entry (shared across profiles, path varies) ───────────────────

function iwBridgeServer(bridgePath: string): McpServer {
  return {
    id: "iw-mcp",
    name: "IntegrateWise MCP Bridge",
    description:
      "stdio bridge to the IntegrateWise cloud MCP server. Handles OAuth client_credentials, " +
      "token refresh, and transparent JSON-RPC forwarding to https://mcp.integratewise.ai.",
    category: "integratewise",
    transport: {
      type: "stdio",
      command: "node",
      args: [bridgePath],
      env: {
        INTEGRATEWISE_MCP_URL: "https://mcp.integratewise.ai",
        INTEGRATEWISE_TENANT_ID: "iw-customer-zero",
        INTEGRATEWISE_ORGANIZATION_ID: "integratewise",
        INTEGRATEWISE_CLIENT_ID: "iw-customer-zero",
      },
    },
    enabled: true,
    profiles: ["dev", "customer-zero"],
    tags: ["spine", "bridge", "first-party"],
  };
}

// ─── All servers in the pool ─────────────────────────────────────────────────

const POOL_SERVERS: Omit<McpServer, "profiles">[] = [
  // ── Cloudflare ────────────────────────────────────────────────────────────
  {
    id: "cloudflare-docs",
    name: "Cloudflare Docs",
    description: "Cloudflare product documentation via MCP.",
    category: "cloudflare",
    transport: { type: "http", url: "https://docs.mcp.cloudflare.com/mcp" },
    enabled: true,
    tags: ["cloudflare", "docs"],
  },
  {
    id: "cloudflare-graphql",
    name: "Cloudflare GraphQL Analytics",
    description: "Cloudflare analytics data via GraphQL.",
    category: "cloudflare",
    transport: { type: "http", url: "https://graphql.mcp.cloudflare.com/mcp" },
    enabled: true,
    tags: ["cloudflare", "analytics"],
  },
  {
    id: "cloudflare-radar",
    name: "Cloudflare Radar",
    description: "Internet traffic, outages, and BGP insights from Cloudflare Radar.",
    category: "cloudflare",
    transport: { type: "http", url: "https://radar.mcp.cloudflare.com/mcp", auth: "oauth" },
    enabled: false,
    tags: ["cloudflare", "observability"],
  },
  {
    id: "cloudflare-api",
    name: "Cloudflare API",
    description: "Full Cloudflare API access via MCP (OAuth protected).",
    category: "cloudflare",
    transport: { type: "http", url: "https://mcp.cloudflare.com/mcp", auth: "oauth" },
    enabled: false,
    tags: ["cloudflare"],
  },
  {
    id: "cloudflare-ai-gateway",
    name: "Cloudflare AI Gateway",
    description: "Manage Cloudflare AI Gateway routes, caches, and logs.",
    category: "cloudflare",
    transport: { type: "http", url: "https://ai-gateway.mcp.cloudflare.com/mcp", auth: "oauth" },
    enabled: false,
    tags: ["cloudflare", "ai"],
  },
  {
    id: "cloudflare-observability",
    name: "Cloudflare Observability",
    description: "Workers Logs and analytics via Cloudflare Observability MCP.",
    category: "cloudflare",
    transport: { type: "http", url: "https://observability.mcp.cloudflare.com/mcp", auth: "oauth" },
    enabled: false,
    tags: ["cloudflare", "observability"],
  },
  {
    id: "cloudflare-agents",
    name: "Cloudflare Agents",
    description: "Cloudflare Agents runtime MCP endpoint.",
    category: "cloudflare",
    transport: { type: "http", url: "https://agents.cloudflare.com/mcp" },
    enabled: true,
    tags: ["cloudflare", "agents"],
  },
  // ── Dev tools ─────────────────────────────────────────────────────────────
  {
    id: "github",
    name: "GitHub",
    description: "GitHub Copilot MCP — repositories, issues, pull requests, and code search.",
    category: "devtools",
    transport: { type: "http", url: "https://api.githubcopilot.com/mcp/" },
    enabled: true,
    tags: ["github", "engineering"],
  },
  {
    id: "playwright",
    name: "Playwright",
    description: "Browser automation via Playwright for testing and web scraping.",
    category: "devtools",
    transport: {
      type: "stdio",
      command: "npx",
      args: ["-y", "@playwright/mcp@latest"],
    },
    enabled: true,
    tags: ["testing", "automation"],
  },
  {
    id: "sentry",
    name: "Sentry",
    description: "Error monitoring, issue triage, and stack trace analysis via Sentry.",
    category: "devtools",
    transport: { type: "http", url: "https://mcp.sentry.dev/mcp" },
    enabled: false,
    tags: ["observability", "errors"],
  },
  {
    id: "postman",
    name: "Postman",
    description: "API testing, collection management, and code generation.",
    category: "devtools",
    transport: { type: "http", url: "https://mcp.postman.com/mcp" },
    enabled: false,
    tags: ["api", "testing"],
  },
  // ── Productivity / knowledge ───────────────────────────────────────────────
  {
    id: "notion",
    name: "Notion",
    description: "Read and write Notion pages, databases, and blocks.",
    category: "productivity",
    transport: { type: "http", url: "https://mcp.notion.com/mcp", auth: "oauth" },
    enabled: false,
    tags: ["knowledge", "docs"],
  },
  {
    id: "linear",
    name: "Linear",
    description: "Issue tracking, project management, and cycle management via Linear.",
    category: "devtools",
    transport: { type: "http", url: "https://mcp.linear.app/mcp" },
    enabled: false,
    tags: ["issues", "planning"],
  },
  {
    id: "google-chat",
    name: "Google Chat",
    description: "Google Chat messaging via Google MCP.",
    category: "productivity",
    transport: { type: "http", url: "https://chatmcp.googleapis.com/mcp/v1" },
    enabled: true,
    tags: ["messaging"],
  },
  {
    id: "firecrawl",
    name: "Firecrawl",
    description: "Web scraping and crawling via Firecrawl (API key required).",
    category: "data",
    transport: {
      type: "http",
      url: "https://mcp.firecrawl.dev/${FIRECRAWL_API_KEY}/v2/mcp",
    },
    enabled: true,
    tags: ["crawl", "scraping"],
  },
  // ── CRM ───────────────────────────────────────────────────────────────────
  {
    id: "hubspot",
    name: "HubSpot",
    description: "CRM contacts, deals, companies, and activities via HubSpot MCP.",
    category: "crm",
    transport: { type: "http", url: "https://mcp.hubspot.com" },
    enabled: false,
    tags: ["crm"],
  },
  {
    id: "attio",
    name: "Attio",
    description: "Attio CRM — contacts, workspace objects, and records.",
    category: "crm",
    transport: { type: "http", url: "https://mcp.attio.com/mcp" },
    enabled: false,
    tags: ["crm"],
  },
  {
    id: "pipedrive-openapi",
    name: "Pipedrive (OpenAPI)",
    description: "Pipedrive CRM via AWS Labs OpenAPI MCP server (uvx, requires API token).",
    category: "crm",
    transport: {
      type: "stdio",
      command: "uvx",
      args: ["awslabs.openapi-mcp-server@latest"],
      env: {
        OPENAPI_SPEC_URL: "${PIPEDRIVE_OPENAPI_SPEC_URL}",
        API_BASE_URL: "https://api.pipedrive.com",
        PIPEDRIVE_API_TOKEN: "${PIPEDRIVE_API_TOKEN}",
        CUS0_TENANT_ID: "iw-customer-zero",
        CUS0_ORGANIZATION_ID: "integratewise",
      },
    },
    enabled: false,
    tags: ["crm", "openapi"],
  },
  // ── Data / analytics ──────────────────────────────────────────────────────
  {
    id: "brave-search",
    name: "Brave Search",
    description: "Web and news search via Brave Search API (API key required).",
    category: "data",
    transport: {
      type: "stdio",
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-brave-search"],
      env: { BRAVE_API_KEY: "${BRAVE_API_KEY}" },
    },
    enabled: true,
    tags: ["search"],
  },
  {
    id: "posthog",
    name: "PostHog",
    description: "Product analytics, feature flags, and session recordings via PostHog.",
    category: "data",
    transport: { type: "http", url: "https://mcp.posthog.com/mcp" },
    enabled: false,
    tags: ["analytics"],
  },
  // ── Infrastructure / monitoring ───────────────────────────────────────────
  {
    id: "grafana",
    name: "Grafana",
    description: "Dashboard queries, alert management, and metrics via Grafana MCP (Docker).",
    category: "infra",
    transport: {
      type: "stdio",
      command: "docker",
      args: [
        "run", "--rm", "-i",
        "-e", "GRAFANA_URL",
        "-e", "GRAFANA_SERVICE_ACCOUNT_TOKEN",
        "grafana/mcp-grafana",
        "-t", "stdio",
      ],
      env: {
        GRAFANA_URL: "${GRAFANA_URL}",
        GRAFANA_SERVICE_ACCOUNT_TOKEN: "${GRAFANA_SERVICE_ACCOUNT_TOKEN}",
      },
    },
    enabled: false,
    tags: ["monitoring", "observability"],
  },
  // ── Utilities ─────────────────────────────────────────────────────────────
  {
    id: "memory",
    name: "Memory",
    description: "Persistent cross-session memory store for agents (JSONL file-backed).",
    category: "utility",
    transport: {
      type: "stdio",
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-memory"],
      env: { MEMORY_FILE_PATH: "${MEMORY_FILE_PATH}" },
    },
    enabled: true,
    tags: ["memory", "agents"],
  },
  {
    id: "sequential-thinking",
    name: "Sequential Thinking",
    description: "Step-by-step reasoning scaffold for complex multi-step tasks.",
    category: "utility",
    transport: {
      type: "stdio",
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-sequential-thinking"],
    },
    enabled: true,
    tags: ["reasoning", "agents"],
  },
  {
    id: "time",
    name: "Time",
    description: "Current time and timezone conversion via mcp-server-time.",
    category: "utility",
    transport: {
      type: "stdio",
      command: "uvx",
      args: ["mcp-server-time", "--local-timezone", "Asia/Kolkata"],
    },
    enabled: true,
    tags: ["utility"],
  },
  {
    id: "openapi-integratewise",
    name: "IntegrateWise OpenAPI",
    description:
      "IntegrateWise REST API via AWS Labs OpenAPI MCP server — full platform access over MCP.",
    category: "integratewise",
    transport: {
      type: "stdio",
      command: "uvx",
      args: ["awslabs.openapi-mcp-server@latest"],
      env: {
        OPENAPI_SPEC_URL: "https://api.integratewise.ai/openapi.json",
        API_BASE_URL: "https://api.integratewise.ai",
        CUS0_TENANT_ID: "iw-customer-zero",
        CUS0_ORGANIZATION_ID: "integratewise",
      },
    },
    enabled: false,
    tags: ["integratewise", "openapi", "first-party"],
  },
];

// ─── Profile-specific filesystem server ──────────────────────────────────────

function filesystemServer(repoPath: string): McpServer {
  return {
    id: "filesystem-integratewise",
    name: "Filesystem (IntegrateWise repo)",
    description: "Read/write access to the IntegrateWise monorepo via filesystem MCP server.",
    category: "utility",
    transport: {
      type: "stdio",
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-filesystem", repoPath],
    },
    enabled: true,
    tags: ["filesystem", "dev"],
  };
}

// ─── Manifest builders ────────────────────────────────────────────────────────

/**
 * Returns the full MCP pool manifest for the **dev** profile.
 * Bridge path points to the monorepo scripts directory.
 */
export function buildDevManifest(opts?: { repoRoot?: string }): McpPoolManifest {
  const repoRoot = opts?.repoRoot ?? "/Users/nirmal/Github/integratewise-live";
  const bridgePath = `${repoRoot}/scripts/integratewise-mcp-bridge.mjs`;

  return {
    version: "1.0",
    publishedAt: new Date().toISOString(),
    tenantId: "dev",
    organizationId: "integratewise",
    profile: "dev",
    servers: [
      iwBridgeServer(bridgePath),
      filesystemServer(repoRoot),
      ...POOL_SERVERS,
    ],
  };
}

/**
 * Returns the full MCP pool manifest for the **customer-zero** profile.
 * Bridge path resolves from a globally installed npm location.
 */
export function buildCustomerZeroManifest(): McpPoolManifest {
  // In production/CI the bridge is installed globally via npm
  const bridgePath = "/usr/local/lib/node_modules/@integratewise/mcp-bridge/dist/bridge.mjs";

  return {
    version: "1.0",
    publishedAt: new Date().toISOString(),
    tenantId: "iw-customer-zero",
    organizationId: "integratewise",
    profile: "customer-zero",
    servers: [
      iwBridgeServer(bridgePath),
      filesystemServer("/opt/integratewise/live"),
      ...POOL_SERVERS,
    ],
  };
}

/**
 * Build a manifest for any profile/tenant. Falls back to customer-zero shape.
 */
export function buildManifest(
  profile: "dev" | "customer-zero",
  opts?: { repoRoot?: string }
): McpPoolManifest {
  return profile === "dev" ? buildDevManifest(opts) : buildCustomerZeroManifest();
}

/**
 * Convert a McpPoolManifest to the `mcpServers` shape used by Claude Desktop /
 * Cursor / other MCP clients that consume claude_desktop_config.json.
 */
export function toClientConfig(
  manifest: McpPoolManifest
): Record<string, unknown> {
  const mcpServers: Record<string, unknown> = {};

  for (const server of manifest.servers) {
    if (!server.enabled) continue;

    const { transport } = server;
    if (transport.type === "stdio") {
      mcpServers[server.id] = {
        command: transport.command,
        args: transport.args,
        ...(transport.env ? { env: transport.env } : {}),
      };
    } else {
      mcpServers[server.id] = {
        url: transport.url,
        ...(transport.auth ? { auth: transport.auth } : {}),
        ...(transport.transport ? { transport: transport.transport } : {}),
      };
    }
  }

  return { mcpServers };
}

// ─── Convenience accessors ───────────────────────────────────────────────────

/** All server IDs in the pool (enabled + disabled). */
export function getAllServerIds(manifest: McpPoolManifest): string[] {
  return manifest.servers.map((s) => s.id);
}

/** Enabled servers only. */
export function getEnabledServers(manifest: McpPoolManifest): McpServer[] {
  return manifest.servers.filter((s) => s.enabled);
}

/** Servers grouped by category. */
export function groupByCategory(
  manifest: McpPoolManifest
): Record<McpServerCategory, McpServer[]> {
  const out: Record<McpServerCategory, McpServer[]> = {
    integratewise: [],
    cloudflare: [],
    devtools: [],
    productivity: [],
    crm: [],
    data: [],
    infra: [],
    utility: [],
  };
  for (const s of manifest.servers) {
    out[s.category].push(s);
  }
  return out;
}
