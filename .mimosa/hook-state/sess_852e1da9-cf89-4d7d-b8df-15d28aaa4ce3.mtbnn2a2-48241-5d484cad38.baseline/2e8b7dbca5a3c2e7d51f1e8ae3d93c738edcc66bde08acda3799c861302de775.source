/**
 * MCP Pool System
 *
 * The platform owns and manages the MCP (Model Context Protocol) pool.
 * MCPs are the available tools and capabilities that models can access.
 *
 * This is the ONE thing the platform owns directly (plus auth).
 */

export type MCPProvider = "anthropic" | "openai" | "google" | "custom";

export interface MCPCapability {
  id: string;
  name: string;
  version: string;
  provider: MCPProvider;
  description: string;
  endpoint: string;
  enabled: boolean;
  tools: MCPTool[];
}

export interface MCPTool {
  id: string;
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
}

export interface MCPPool {
  id: string;
  name: string;
  description: string;
  capabilities: MCPCapability[];
  version: string;
  lastUpdated: Date;
}

/**
 * The platform's owned MCP pool
 */
export const PLATFORM_MCP_POOL: MCPPool = {
  id: "platform-mcp-pool-v1",
  name: "Platform MCP Pool",
  description: "Model Context Protocol capabilities available to the platform",
  version: "1.0.0",
  lastUpdated: new Date(),
  capabilities: [
    {
      id: "claude-mcp",
      name: "Claude MCP",
      version: "1.0.0",
      provider: "anthropic",
      description: "Anthropic Claude model context protocol",
      endpoint: "https://api.anthropic.com/mcp",
      enabled: true,
      tools: [
        {
          id: "claude-text-generation",
          name: "Text Generation",
          description: "Generate text using Claude",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
        {
          id: "claude-code-analysis",
          name: "Code Analysis",
          description: "Analyze code with Claude",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
      ],
    },
    {
      id: "openai-mcp",
      name: "OpenAI MCP",
      version: "1.0.0",
      provider: "openai",
      description: "OpenAI GPT model context protocol",
      endpoint: "https://api.openai.com/mcp",
      enabled: true,
      tools: [
        {
          id: "gpt-completion",
          name: "Completion",
          description: "Generate completions using GPT",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
      ],
    },
    {
      id: "github-mcp",
      name: "GitHub MCP",
      version: "1.0.0",
      provider: "custom",
      description: "GitHub integration via MCP",
      endpoint: "/api/mcp/github",
      enabled: true,
      tools: [
        {
          id: "github-repo-search",
          name: "Repository Search",
          description: "Search GitHub repositories",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
        {
          id: "github-issue-management",
          name: "Issue Management",
          description: "Manage GitHub issues",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
      ],
    },
    {
      id: "slack-mcp",
      name: "Slack MCP",
      version: "1.0.0",
      provider: "custom",
      description: "Slack integration via MCP",
      endpoint: "/api/mcp/slack",
      enabled: true,
      tools: [
        {
          id: "slack-message-send",
          name: "Send Message",
          description: "Send messages to Slack",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
        {
          id: "slack-channel-search",
          name: "Channel Search",
          description: "Search Slack channels",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
      ],
    },
    {
      id: "database-mcp",
      name: "Database MCP",
      version: "1.0.0",
      provider: "custom",
      description: "Database query execution via MCP",
      endpoint: "/api/mcp/database",
      enabled: true,
      tools: [
        {
          id: "sql-query-execute",
          name: "Execute SQL Query",
          description: "Execute parameterized SQL queries",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
        {
          id: "schema-introspection",
          name: "Schema Introspection",
          description: "Inspect database schema",
          inputSchema: { type: "object" },
          outputSchema: { type: "object" },
        },
      ],
    },
  ],
};

/**
 * Get all enabled MCP capabilities
 */
export function getEnabledMCPCapabilities(): MCPCapability[] {
  return PLATFORM_MCP_POOL.capabilities.filter((cap) => cap.enabled);
}

/**
 * Get MCP capability by ID
 */
export function getMCPCapability(id: string): MCPCapability | undefined {
  return PLATFORM_MCP_POOL.capabilities.find((cap) => cap.id === id);
}

/**
 * Get all tools from enabled capabilities
 */
export function getAllMCPTools(): MCPTool[] {
  return getEnabledMCPCapabilities().flatMap((cap) => cap.tools);
}

/**
 * Get tools from a specific capability
 */
export function getCapabilityTools(capabilityId: string): MCPTool[] {
  const capability = getMCPCapability(capabilityId);
  return capability?.tools ?? [];
}
