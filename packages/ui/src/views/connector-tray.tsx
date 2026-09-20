/**
 * Connector Tray — UI component for displaying discovered tools from host platforms.
 * Part of the cascade discovery flow.
 */

"use client";

import { useState, useEffect } from "react";
import { cn } from "../utils";
import { Button } from "../components/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/card";
import { Badge } from "../components/badge";
import { Input } from "../components/input";
import { Tabs, TabsList, TabsTrigger } from "../components/tabs";
import { Separator } from "../components/separator";
import { Skeleton } from "../components/skeleton";
import { Alert, AlertDescription, AlertTitle } from "../components/alert";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/dropdown-menu";

export type HostPlatform = "chatgpt" | "claude" | "gemini" | "copilot";

export interface DiscoveredTool {
  id: string;
  name: string;
  type: string;
  category: string;
  description?: string;
  iconUrl?: string;
  config: Record<string, unknown>;
  capabilities: DiscoveredCapability[];
  authType: "oauth" | "api_key" | "personal_access_token";
  isConnected: boolean;
  connectedAt?: string;
  metadata?: Record<string, unknown>;
  integrationManagerId: string;
  discoveredAt: string;
  platform: HostPlatform;
}

export interface DiscoveredCapability {
  name: string;
  description: string;
  type: "read" | "write" | "action" | "trigger";
  schema?: Record<string, unknown>;
}

export interface ConnectorTrayProps {
  tenantId: string;
  onToolConnect?: (toolId: string) => Promise<void>;
  onToolDisconnect?: (toolId: string) => Promise<void>;
  onToolConfigure?: (tool: DiscoveredTool) => void;
  className?: string;
}

function PlatformBadge({ platform }: { platform: HostPlatform }) {
  const styles: Record<HostPlatform, string> = {
    chatgpt: "bg-green-100 text-green-800",
    claude: "bg-purple-100 text-purple-800",
    gemini: "bg-blue-100 text-blue-800",
    copilot: "bg-gray-100 text-gray-800",
  };

  const labels: Record<HostPlatform, string> = {
    chatgpt: "ChatGPT",
    claude: "Claude",
    gemini: "Gemini",
    copilot: "Copilot",
  };

  return (
    <Badge className={cn(styles[platform], "capitalize")}>
      {labels[platform]}
    </Badge>
  );
}

function ToolCard({ tool, onConnect, onDisconnect, onConfigure, isConnecting }: {
  tool: DiscoveredTool;
  onConnect?: (toolId: string) => Promise<void>;
  onDisconnect?: (toolId: string) => Promise<void>;
  onConfigure?: (tool: DiscoveredTool) => void;
  isConnecting: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleConnect = async () => {
    if (onConnect && !tool.isConnected) {
      await onConnect(tool.integrationManagerId);
    }
  };

  const handleDisconnect = async () => {
    if (onDisconnect && tool.isConnected) {
      await onDisconnect(tool.integrationManagerId);
    }
  };

  const handleConfigure = () => {
    if (onConfigure) {
      onConfigure(tool);
    }
  };

  const categoryLabels: Record<string, string> = {
    "crm": "CRM",
    "marketing": "Marketing",
    "analytics": "Analytics",
    "productivity": "Productivity",
    "communication": "Communication",
    "development": "Development",
    "finance": "Finance",
    "hr": "Human Resources",
    "support": "Support",
    "ai-assistant": "AI Assistant",
    "plugin": "Plugin",
    "gpt": "GPT",
    "mcp-server": "MCP Server",
    "integration": "Integration",
    "other": "Other",
  };

  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {tool.iconUrl && (
              <img
                src={tool.iconUrl}
                alt={tool.name}
                className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="truncate text-base font-medium">{tool.name}</CardTitle>
                <PlatformBadge platform={tool.platform} />
                <Badge variant="secondary" className="text-xs">
                  {categoryLabels[tool.category] || tool.category}
                </Badge>
              </div>
              <CardDescription className="text-sm mt-1 line-clamp-2">
                {tool.description || "No description available"}
              </CardDescription>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <span>Type: {tool.type}</span>
                <Separator orientation="vertical" className="h-3" />
                <span>Auth: {tool.authType}</span>
                {tool.metadata?.version ? (
                  <>
                    <Separator orientation="vertical" className="h-3" />
                    <span>v{String(tool.metadata.version)}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                aria-label={`Actions for ${tool.name}`}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleConfigure}>
                Configure
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleConnect}
                disabled={isConnecting || tool.isConnected}
                className={tool.isConnected ? "text-muted-foreground" : ""}
              >
                {tool.isConnected ? "Connected ✓" : "Connect"}
              </DropdownMenuItem>
              {tool.isConnected && (
                <DropdownMenuItem onClick={handleDisconnect} className="text-destructive">
                  Disconnect
                </DropdownMenuItem>
              )}
              <DropdownMenuItem>
                View Details
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {isExpanded && (
          <div className="space-y-4 pt-4 border-t">
            <div>
              <h4 className="text-sm font-medium mb-2">Capabilities</h4>
              <div className="flex flex-wrap gap-2">
                {tool.capabilities.length > 0 ? (
                  tool.capabilities.map((cap) => (
                    <Badge key={cap.name} variant="outline" className="text-xs">
                      {cap.name} ({cap.type})
                    </Badge>
                  ))
                ) : (
                  <Badge variant="secondary" className="text-xs">No capabilities listed</Badge>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Configuration</h4>
              <pre className="bg-muted p-3 rounded text-xs overflow-auto max-h-40">
                {JSON.stringify(tool.config, null, 2)}
              </pre>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Discovered: {new Date(tool.discoveredAt).toLocaleDateString()}</span>
              {tool.connectedAt && (
                <>
                  <Separator orientation="vertical" className="h-3" />
                  <span>Connected: {new Date(tool.connectedAt).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Show Less" : "Show Details"}
          <svg
            className={cn("ml-2 h-4 w-4 transition-transform", isExpanded && "rotate-180")}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </Button>

        {!tool.isConnected && onConnect && (
          <Button
            className="w-full mt-2"
            onClick={handleConnect}
            disabled={isConnecting}
          >
            {isConnecting ? "Connecting..." : "Connect to Workspace"}
          </Button>
        )}

        {tool.isConnected && onDisconnect && (
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={handleDisconnect}
            disabled={isConnecting}
          >
            {isConnecting ? "Disconnecting..." : "Disconnect from Workspace"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function ToolSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-full" />
      </CardContent>
    </Card>
  );
}

export function ConnectorTray({ tenantId, onToolConnect, onToolDisconnect, onToolConfigure, className }: ConnectorTrayProps) {
  const [tools, setTools] = useState<DiscoveredTool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | HostPlatform>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [connectingIds, setConnectingIds] = useState<Set<string>>(new Set());

  const fetchTools = async () => {
    try {
      setLoading(true);
      setError(null);

      // In production, this would call the Integration Manager MCP
      // For now, we'll use a mock API endpoint
      const response = await fetch(`/api/v1/integrations/tools?tenantId=${tenantId}`, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch discovered tools");
      }

      const data = await response.json();
      setTools(data.tools || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      // Set mock data for development
      setTools(getMockTools());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTools();
  }, [tenantId]);

  const filteredTools = tools.filter((tool) => {
    const matchesPlatform = activeTab === "all" || tool.platform === activeTab;
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPlatform && matchesSearch;
  });

  const handleConnect = async (toolId: string) => {
    if (!onToolConnect) return;
    setConnectingIds(prev => new Set(prev).add(toolId));
    try {
      await onToolConnect(toolId);
      // Update local state
      setTools(prev => prev.map(tool =>
        tool.integrationManagerId === toolId ? { ...tool, isConnected: true, connectedAt: new Date().toISOString() } : tool
      ));
    } finally {
      setConnectingIds(prev => {
        const next = new Set(prev);
        next.delete(toolId);
        return next;
      });
    }
  };

  const handleDisconnect = async (toolId: string) => {
    if (!onToolDisconnect) return;
    setConnectingIds(prev => new Set(prev).add(toolId));
    try {
      await onToolDisconnect(toolId);
      setTools(prev => prev.map(tool =>
        tool.integrationManagerId === toolId ? { ...tool, isConnected: false, connectedAt: undefined } : tool
      ));
    } finally {
      setConnectingIds(prev => {
        const next = new Set(prev);
        next.delete(toolId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64 mt-1" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <ToolSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error && tools.length === 0) {
    return (
      <Alert className={cn("w-full", className)}>
        <AlertTitle>Failed to load discovered tools</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <Button onClick={fetchTools} className="mt-2">Retry</Button>
      </Alert>
    );
  }

  const platformTabs: { value: "all" | HostPlatform; label: string }[] = [
    { value: "all", label: "All Tools" },
    { value: "chatgpt", label: "ChatGPT" },
    { value: "claude", label: "Claude" },
    { value: "gemini", label: "Gemini" },
    { value: "copilot", label: "Copilot" },
  ];

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Connector Tray</h2>
          <p className="text-muted-foreground">
            Discovered tools from your connected AI platforms. Connect them to your workspace.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={fetchTools} disabled={loading}>
            <svg className="mr-2 h-4 w-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "all" | HostPlatform)} className="flex-1">
          <TabsList className="grid w-full grid-cols-5 sm:grid-cols-5" aria-label="Filter tools by platform">
            {platformTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative max-w-xs flex-1 sm:max-w-md">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input
            placeholder="Search tools..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="pl-10"
            aria-label="Search tools"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span>Total: <strong className="text-foreground">{tools.length}</strong></span>
        <span>Connected: <strong className="text-foreground">{tools.filter(t => t.isConnected).length}</strong></span>
        <span>Available: <strong className="text-foreground">{tools.filter(t => !t.isConnected).length}</strong></span>
        {filteredTools.length !== tools.length && (
          <span>Showing: <strong className="text-foreground">{filteredTools.length}</strong></span>
        )}
      </div>

      {/* Tool Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.integrationManagerId}
              tool={tool}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onConfigure={onToolConfigure}
              isConnecting={connectingIds.has(tool.integrationManagerId)}
            />
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <svg className="mx-auto h-12 w-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h3 className="mt-4 text-lg font-medium">No tools found</h3>
            <p className="mt-2 text-muted-foreground">
              {searchQuery || activeTab !== "all"
                ? "Try adjusting your filters or search query."
                : "Connect your AI platforms to discover their tools."}
            </p>
            {(!searchQuery && activeTab === "all") && (
              <Button className="mt-4" onClick={fetchTools}>
                Refresh Discovery
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Mock data for development
function getMockTools(): DiscoveredTool[] {
  const now = new Date().toISOString();
  return [
    {
      id: "salesforce",
      name: "Salesforce",
      type: "integration",
      category: "crm",
      description: "Connect to your Salesforce instance to sync contacts, accounts, and opportunities.",
      iconUrl: "https://cdn.sanity.io/images/.../salesforce-logo.png",
      config: { instanceUrl: "https://mycompany.my.salesforce.com", apiVersion: "v58.0" },
      capabilities: [
        { name: "Read Contacts", description: "Read contact records", type: "read" },
        { name: "Write Contacts", description: "Create and update contacts", type: "write" },
        { name: "Query Reports", description: "Run SOQL queries", type: "action" },
      ],
      authType: "oauth",
      isConnected: false,
      metadata: { version: "1.0.0", vendor: "Salesforce" },
      integrationManagerId: "discovered_chatgpt_salesforce_123",
      discoveredAt: now,
      platform: "chatgpt",
    },
    {
      id: "hubspot",
      name: "HubSpot",
      type: "integration",
      category: "marketing",
      description: "Sync marketing data, contacts, and deals from HubSpot.",
      iconUrl: "https://cdn.sanity.io/images/.../hubspot-logo.png",
      config: { portalId: "1234567" },
      capabilities: [
        { name: "Read Contacts", description: "Read contact properties", type: "read" },
        { name: "Read Deals", description: "Access deal pipeline", type: "read" },
        { name: "Create Contacts", description: "Add new contacts", type: "write" },
      ],
      authType: "oauth",
      isConnected: true,
      connectedAt: new Date(Date.now() - 86400000).toISOString(),
      metadata: { version: "2.1.0", vendor: "HubSpot" },
      integrationManagerId: "discovered_chatgpt_hubspot_124",
      discoveredAt: now,
      platform: "chatgpt",
    },
    {
      id: "notion",
      name: "Notion",
      type: "integration",
      category: "productivity",
      description: "Access and modify Notion pages, databases, and blocks.",
      iconUrl: "https://cdn.sanity.io/images/.../notion-logo.png",
      config: { workspaceId: "abc123" },
      capabilities: [
        { name: "Read Pages", description: "Read page content", type: "read" },
        { name: "Write Pages", description: "Create and update pages", type: "write" },
        { name: "Query Databases", description: "Query database entries", type: "action" },
      ],
      authType: "oauth",
      isConnected: false,
      metadata: { version: "1.0.0", vendor: "Notion" },
      integrationManagerId: "discovered_chatgpt_notion_125",
      discoveredAt: now,
      platform: "chatgpt",
    },
    {
      id: "github",
      name: "GitHub",
      type: "integration",
      category: "development",
      description: "Manage repositories, issues, pull requests, and workflows.",
      iconUrl: "https://cdn.sanity.io/images/.../github-logo.png",
      config: { org: "myorg" },
      capabilities: [
        { name: "Read Repos", description: "List repositories", type: "read" },
        { name: "Read Issues", description: "Access issues", type: "read" },
        { name: "Create PRs", description: "Create pull requests", type: "write" },
        { name: "Trigger Workflows", description: "Run CI/CD workflows", type: "action" },
      ],
      authType: "personal_access_token",
      isConnected: false,
      metadata: { version: "1.0.0", vendor: "GitHub" },
      integrationManagerId: "discovered_claude_github_126",
      discoveredAt: now,
      platform: "claude",
    },
    {
      id: "linear",
      name: "Linear",
      type: "integration",
      category: "productivity",
      description: "Manage issues, projects, and cycles in Linear.",
      iconUrl: "https://cdn.sanity.io/images/.../linear-logo.png",
      config: { teamId: "team_abc" },
      capabilities: [
        { name: "Read Issues", description: "Read issue data", type: "read" },
        { name: "Create Issues", description: "Create new issues", type: "write" },
        { name: "Update Issues", description: "Modify issue state", type: "write" },
      ],
      authType: "oauth",
      isConnected: false,
      metadata: { version: "1.0.0", vendor: "Linear" },
      integrationManagerId: "discovered_claude_linear_127",
      discoveredAt: now,
      platform: "claude",
    },
    {
      id: "mcp-filesystem",
      name: "Filesystem MCP Server",
      type: "mcp-server",
      category: "development",
      description: "Access local filesystem through Model Context Protocol.",
      iconUrl: "https://cdn.sanity.io/images/.../filesystem-icon.png",
      config: { command: "npx", args: ["-y", "@modelcontextprotocol/server-filesystem", "/Users/user/projects"], transport: "stdio" },
      capabilities: [
        { name: "Read Files", description: "Read file contents", type: "read" },
        { name: "Write Files", description: "Write file contents", type: "write" },
        { name: "List Directory", description: "List directory contents", type: "action" },
      ],
      authType: "api_key",
      isConnected: true,
      connectedAt: new Date(Date.now() - 3600000).toISOString(),
      metadata: { version: "1.0.0", author: "Anthropic", repository: "github.com/modelcontextprotocol/servers" },
      integrationManagerId: "discovered_claude_mcp-filesystem_128",
      discoveredAt: now,
      platform: "claude",
    },
    {
      id: "slack",
      name: "Slack",
      type: "integration",
      category: "communication",
      description: "Send messages, manage channels, and monitor activity in Slack.",
      iconUrl: "https://cdn.sanity.io/images/.../slack-logo.png",
      config: { workspaceId: "T123456" },
      capabilities: [
        { name: "Read Channels", description: "List channels", type: "read" },
        { name: "Post Messages", description: "Send messages", type: "write" },
        { name: "React to Messages", description: "Add reactions", type: "action" },
      ],
      authType: "oauth",
      isConnected: false,
      metadata: { version: "1.0.0", vendor: "Slack" },
      integrationManagerId: "discovered_chatgpt_slack_129",
      discoveredAt: now,
      platform: "chatgpt",
    },
    {
      id: "gpt-data-analyst",
      name: "Data Analyst GPT",
      type: "gpt",
      category: "ai-assistant",
      description: "Custom GPT for data analysis and visualization.",
      iconUrl: "https://cdn.sanity.io/images/.../gpt-icon.png",
      config: { gptId: "gpt-data-analyst", actions: [], knowledge: [] },
      capabilities: [
        { name: "Analyze Data", description: "Analyze CSV/Excel data", type: "action" },
        { name: "Create Charts", description: "Generate visualizations", type: "action" },
      ],
      authType: "oauth",
      isConnected: false,
      metadata: { version: "1.0.0", author: "OpenAI", verified: true },
      integrationManagerId: "discovered_chatgpt_gpt-data-analyst_130",
      discoveredAt: now,
      platform: "chatgpt",
    },
  ];
}