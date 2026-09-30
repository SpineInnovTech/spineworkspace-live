/**
 * MCP Server Registry
 *
 * Defines all MCP servers exposed by the platform with their dependencies,
 * deployment endpoints, and connection requirements.
 *
 * All servers are deployed to Cloudflare Workers and discoverable via registry.
 */

export type MCPServerDeployment = "cloudflare" | "vercel" | "custom";

export interface MCPServerDependency {
  name: string;
  type: "env" | "api" | "service" | "resource";
  required: boolean;
  description: string;
  example?: string;
}

export interface MCPServer {
  id: string;
  name: string;
  vendor: string;
  description: string;
  version: string;
  deployment: MCPServerDeployment;
  endpoint: string;
  wsEndpoint?: string;
  capabilities: string[];
  dependencies: MCPServerDependency[];
  tools: string[];
  resources: string[];
  prompts: string[];
  authType: "none" | "bearer" | "oauth2" | "api-key";
  status: "active" | "beta" | "deprecated";
  documentation: string;
  logo?: string;
  createdAt: string;
  lastUpdated: string;
}

/**
 * MCP Servers exposed on Cloudflare Workers
 */
export const MCP_SERVERS: Record<string, MCPServer> = {
  // Claude AI via Anthropic
  claude: {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    description: "Claude AI model with tool use, vision, and extended context",
    version: "3.5",
    deployment: "cloudflare",
    endpoint: "https://mcp-claude.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-claude.spineworkspace.workers.dev/ws",
    capabilities: ["models", "tools", "vision", "text", "json-mode", "streaming"],
    dependencies: [
      {
        name: "ANTHROPIC_API_KEY",
        type: "env",
        required: true,
        description: "Anthropic API key for Claude access",
        example: "sk-ant-...",
      },
      {
        name: "CLAUDE_MODEL",
        type: "env",
        required: false,
        description: "Claude model version (default: claude-3-5-sonnet-20241022)",
        example: "claude-3-5-sonnet-20241022",
      },
    ],
    tools: ["execute_code", "search_docs", "fetch_url", "analyze_data"],
    resources: ["knowledge_base", "file_store", "context_cache"],
    prompts: ["system_prompt", "user_context", "task_instructions"],
    authType: "api-key",
    status: "active",
    documentation: "https://docs.anthropic.com/en/api/messages",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Claude_Logo.svg/1024px-Claude_Logo.svg.png",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // OpenAI GPT
  openai: {
    id: "openai",
    name: "OpenAI",
    vendor: "OpenAI",
    description: "GPT-4, GPT-4o with function calling and vision",
    version: "4.0",
    deployment: "cloudflare",
    endpoint: "https://mcp-openai.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-openai.spineworkspace.workers.dev/ws",
    capabilities: ["models", "tools", "vision", "text", "embeddings", "streaming"],
    dependencies: [
      {
        name: "OPENAI_API_KEY",
        type: "env",
        required: true,
        description: "OpenAI API key",
        example: "sk-proj-...",
      },
      {
        name: "OPENAI_ORG_ID",
        type: "env",
        required: false,
        description: "OpenAI organization ID",
        example: "org-...",
      },
    ],
    tools: ["execute_code", "web_search", "file_operations", "data_analysis"],
    resources: ["file_store", "embeddings_index", "fine_tuned_models"],
    prompts: ["system_prompt", "few_shot_examples", "task_context"],
    authType: "api-key",
    status: "active",
    documentation: "https://platform.openai.com/docs/api-reference",
    logo: "https://cdn.worldvectorlogo.com/logos/openai-2.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // GitHub
  github: {
    id: "github",
    name: "GitHub",
    vendor: "GitHub",
    description: "GitHub API for repos, issues, PRs, actions, and workflows",
    version: "2024-01-01",
    deployment: "cloudflare",
    endpoint: "https://mcp-github.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-github.spineworkspace.workers.dev/ws",
    capabilities: ["repositories", "issues", "pull_requests", "workflows", "actions"],
    dependencies: [
      {
        name: "GITHUB_TOKEN",
        type: "env",
        required: true,
        description: "GitHub personal access token",
        example: "ghp_...",
      },
      {
        name: "GITHUB_API_VERSION",
        type: "env",
        required: false,
        description: "GitHub API version",
        example: "2024-01-01",
      },
    ],
    tools: ["create_issue", "create_pr", "trigger_workflow", "list_repos", "search_code"],
    resources: ["repositories", "organizations", "users", "gists"],
    prompts: ["repo_context", "code_review_prompt", "pr_template"],
    authType: "bearer",
    status: "active",
    documentation: "https://docs.github.com/en/rest",
    logo: "https://cdn.worldvectorlogo.com/logos/github-icon-1.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // Slack
  slack: {
    id: "slack",
    name: "Slack",
    vendor: "Slack",
    description: "Slack messaging, channels, workflows, and integrations",
    version: "1.0",
    deployment: "cloudflare",
    endpoint: "https://mcp-slack.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-slack.spineworkspace.workers.dev/ws",
    capabilities: ["messaging", "channels", "workflows", "blocks", "modal"],
    dependencies: [
      {
        name: "SLACK_BOT_TOKEN",
        type: "env",
        required: true,
        description: "Slack Bot User OAuth Token",
        example: "xoxb-...",
      },
      {
        name: "SLACK_SIGNING_SECRET",
        type: "env",
        required: true,
        description: "Slack app signing secret for request verification",
        example: "xxxx...",
      },
      {
        name: "SLACK_APP_ID",
        type: "env",
        required: false,
        description: "Slack app ID",
        example: "A...",
      },
    ],
    tools: ["send_message", "create_channel", "post_block_message", "trigger_workflow"],
    resources: ["channels", "users", "conversations", "files"],
    prompts: ["message_template", "channel_context"],
    authType: "oauth2",
    status: "active",
    documentation: "https://api.slack.com",
    logo: "https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // PostgreSQL Database
  postgres: {
    id: "postgres",
    name: "PostgreSQL",
    vendor: "PostgreSQL",
    description: "PostgreSQL database access with querying and migrations",
    version: "15.0",
    deployment: "cloudflare",
    endpoint: "https://mcp-postgres.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-postgres.spineworkspace.workers.dev/ws",
    capabilities: ["query", "transaction", "migration", "schema_introspection"],
    dependencies: [
      {
        name: "DATABASE_URL",
        type: "env",
        required: true,
        description: "PostgreSQL connection string",
        example: "postgresql://user:password@host:5432/database",
      },
      {
        name: "DATABASE_SSL",
        type: "env",
        required: false,
        description: "Enable SSL for database connection",
        example: "true",
      },
      {
        name: "DATABASE_POOL_SIZE",
        type: "env",
        required: false,
        description: "Connection pool size",
        example: "20",
      },
    ],
    tools: ["execute_query", "execute_migration", "get_schema", "list_tables"],
    resources: ["databases", "tables", "views", "schemas"],
    prompts: ["schema_context", "query_template"],
    authType: "bearer",
    status: "active",
    documentation: "https://www.postgresql.org/docs/",
    logo: "https://cdn.worldvectorlogo.com/logos/postgresql.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // Brave Search
  "brave-search": {
    id: "brave-search",
    name: "Brave Search",
    vendor: "Brave",
    description: "Privacy-focused web search via Brave Search API",
    version: "1.0",
    deployment: "cloudflare",
    endpoint: "https://mcp-brave-search.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-brave-search.spineworkspace.workers.dev/ws",
    capabilities: ["web_search", "news_search", "image_search"],
    dependencies: [
      {
        name: "BRAVE_SEARCH_API_KEY",
        type: "env",
        required: true,
        description: "Brave Search API key",
        example: "xxx...",
      },
    ],
    tools: ["search_web", "search_news", "search_images"],
    resources: ["search_results", "news_articles", "images"],
    prompts: ["search_query", "filter_options"],
    authType: "api-key",
    status: "active",
    documentation: "https://api.search.brave.com/res/v1/web/search",
    logo: "https://cdn.worldvectorlogo.com/logos/brave-3.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // Playwright (Browser Automation)
  playwright: {
    id: "playwright",
    name: "Playwright",
    vendor: "Microsoft",
    description: "Browser automation for web scraping and testing",
    version: "1.45",
    deployment: "cloudflare",
    endpoint: "https://mcp-playwright.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-playwright.spineworkspace.workers.dev/ws",
    capabilities: ["browser_control", "web_scraping", "screenshot", "pdf_generation"],
    dependencies: [
      {
        name: "PLAYWRIGHT_HEADLESS",
        type: "env",
        required: false,
        description: "Run browser in headless mode",
        example: "true",
      },
      {
        name: "PLAYWRIGHT_TIMEOUT",
        type: "env",
        required: false,
        description: "Browser operation timeout in ms",
        example: "30000",
      },
    ],
    tools: ["open_page", "click", "fill", "screenshot", "get_text", "pdf"],
    resources: ["browser_context", "page", "frames"],
    prompts: ["navigation_context", "interaction_steps"],
    authType: "none",
    status: "active",
    documentation: "https://playwright.dev",
    logo: "https://cdn.worldvectorlogo.com/logos/playwright.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // Sentry (Error Tracking & Monitoring)
  sentry: {
    id: "sentry",
    name: "Sentry",
    vendor: "Sentry",
    description: "Error tracking, performance monitoring, and issue management",
    version: "24.0",
    deployment: "cloudflare",
    endpoint: "https://mcp-sentry.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-sentry.spineworkspace.workers.dev/ws",
    capabilities: ["error_tracking", "performance_monitoring", "issue_management"],
    dependencies: [
      {
        name: "SENTRY_AUTH_TOKEN",
        type: "env",
        required: true,
        description: "Sentry authentication token",
        example: "sntrys_...",
      },
      {
        name: "SENTRY_ORG_SLUG",
        type: "env",
        required: true,
        description: "Sentry organization slug",
        example: "my-org",
      },
      {
        name: "SENTRY_PROJECT_SLUG",
        type: "env",
        required: false,
        description: "Sentry project slug",
        example: "my-project",
      },
    ],
    tools: ["get_issues", "create_issue", "get_events", "get_performance_data"],
    resources: ["projects", "issues", "events", "releases"],
    prompts: ["error_context", "debugging_prompt"],
    authType: "bearer",
    status: "active",
    documentation: "https://docs.sentry.io/api/",
    logo: "https://cdn.worldvectorlogo.com/logos/sentry.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },

  // Grafana (Observability & Dashboards)
  grafana: {
    id: "grafana",
    name: "Grafana",
    vendor: "Grafana Labs",
    description: "Metrics, dashboards, and observability querying",
    version: "10.0",
    deployment: "cloudflare",
    endpoint: "https://mcp-grafana.spineworkspace.workers.dev",
    wsEndpoint: "wss://mcp-grafana.spineworkspace.workers.dev/ws",
    capabilities: ["dashboards", "metrics", "alerts", "datasources"],
    dependencies: [
      {
        name: "GRAFANA_URL",
        type: "env",
        required: true,
        description: "Grafana instance URL",
        example: "https://grafana.example.com",
      },
      {
        name: "GRAFANA_API_TOKEN",
        type: "env",
        required: true,
        description: "Grafana API token",
        example: "eyJrIjoixxxx",
      },
    ],
    tools: ["query_metrics", "get_dashboards", "get_alerts", "create_annotation"],
    resources: ["dashboards", "datasources", "teams", "organizations"],
    prompts: ["metric_query", "dashboard_context"],
    authType: "bearer",
    status: "active",
    documentation: "https://grafana.com/docs/grafana/latest/fundamentals/api-overview/",
    logo: "https://cdn.worldvectorlogo.com/logos/grafana.svg",
    createdAt: "2024-01-15",
    lastUpdated: "2024-08-06",
  },
};

/**
 * Get MCP server by ID
 */
export function getMCPServer(id: string): MCPServer | undefined {
  return MCP_SERVERS[id];
}

/**
 * Get all active MCP servers
 */
export function getActiveMCPServers(): MCPServer[] {
  return Object.values(MCP_SERVERS).filter((server) => server.status === "active");
}

/**
 * Get required dependencies for a server
 */
export function getServerDependencies(serverId: string): MCPServerDependency[] {
  const server = getMCPServer(serverId);
  return server?.dependencies || [];
}

/**
 * Get required environment variables for all active servers
 */
export function getAllRequiredEnvVars(): Map<string, MCPServerDependency> {
  const envMap = new Map<string, MCPServerDependency>();

  getActiveMCPServers().forEach((server) => {
    server.dependencies
      .filter((dep) => dep.type === "env" && dep.required)
      .forEach((dep) => {
        if (!envMap.has(dep.name)) {
          envMap.set(dep.name, dep);
        }
      });
  });

  return envMap;
}

/**
 * Validate if all required environment variables are set
 */
export function validateServerEnvVars(
  serverId: string,
  env: Record<string, string | undefined>
): {
  valid: boolean;
  missing: string[];
  errors: string[];
} {
  const server = getMCPServer(serverId);
  if (!server) {
    return { valid: false, missing: [], errors: [`Server ${serverId} not found`] };
  }

  const missing: string[] = [];
  const errors: string[] = [];

  server.dependencies
    .filter((dep) => dep.type === "env" && dep.required)
    .forEach((dep) => {
      if (!env[dep.name]) {
        missing.push(`${dep.name}: ${dep.description}`);
      }
    });

  return {
    valid: missing.length === 0,
    missing,
    errors,
  };
}
