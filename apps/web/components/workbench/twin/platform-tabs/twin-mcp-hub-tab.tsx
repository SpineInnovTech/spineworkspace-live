"use client";

/**
 * TwinMcpHubTab — Adapted Platform MCP Hub & Semantic Tool Catalog.
 *
 * Requirements:
 * - Adapted from apps/platform/components/network/mcp-hub.tsx
 * - Interactive client configuration generator for Claude, Cursor, ChatGPT, Perplexity, and Custom
 *   with endpoint URL, Bearer API key, and one-click copy button (data-testid="copy-config-btn")
 * - Semantic MCP Tools Catalog displaying all 29 ratified tools
 *   (from CANONICAL_29_MCP_TOOLS / MCP_29_TOOLS_CATALOG) with Read vs Write badges,
 *   descriptions, schema arguments, and search filter input (data-testid="tool-search-input")
 * - Web-native UI (@/components/ui/*) without cross-app build collisions
 */

import { useState, useMemo } from "react";
import {
  Check,
  Copy,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Search,
  Wrench,
  Key,
  Terminal,
  ExternalLink,
  Cpu,
  Layers,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  MCP_29_TOOLS_CATALOG,
  type McpToolMetadata,
} from "@/components/workbench/twin/twin-tool-drawer";

export interface AiPlatformConfig {
  id: "claude" | "cursor" | "chatgpt" | "grok" | "perplexity" | "custom";
  name: string;
  vendor: string;
  protocol: string;
  description: string;
  steps: string[];
  configFn: (url: string, key: string) => string;
  configLang: string;
  configLabel: string;
}

export const AI_PLATFORMS: AiPlatformConfig[] = [
  {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    protocol: "MCP (native)",
    description: "Claude supports Model Context Protocol natively. Add SpineWorkspace to Claude Desktop or Claude.ai.",
    steps: [
      "Open Claude Desktop → Settings → Developer → MCP Servers",
      "Click 'Add server' and paste the server configuration snippet below",
      "Add your API key as the Bearer token",
      "Reload Claude — SpineWorkspace tools appear in the tool selector",
    ],
    configFn: (url: string, key: string) =>
      JSON.stringify(
        {
          mcpServers: {
            spineworkspace: {
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${key}` },
            },
          },
        },
        null,
        2
      ),
    configLang: "json",
    configLabel: "Claude Desktop Config (claude_desktop_config.json)",
  },
  {
    id: "cursor",
    name: "Cursor",
    vendor: "Anysphere",
    protocol: "MCP (native)",
    description: "Cursor connects to MCP servers for agentic codebase and context awareness.",
    steps: [
      "Open your project's .cursor/ directory (or ~/.cursor/)",
      "Create or edit mcp.json with the snippet below",
      "Restart Cursor — SpineWorkspace tools appear in Composer",
    ],
    configFn: (url: string, key: string) =>
      JSON.stringify(
        {
          mcpServers: {
            spineworkspace: {
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${key}` },
            },
          },
        },
        null,
        2
      ),
    configLang: "json",
    configLabel: "Cursor MCP Config (.cursor/mcp.json)",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    protocol: "ChatGPT Plugin / Actions",
    description: "Connect custom GPTs and actions to SpineWorkspace via OpenAPI schema.",
    steps: [
      "Open ChatGPT → Explore GPTs → Create a GPT → Configure",
      "Add Action → Import from URL and enter the OpenAPI specification",
      "Set Authentication to API Key (Bearer)",
      "Test actions against the live governed endpoint",
    ],
    configFn: (url: string) => `${url}/api/v1/context:fetch?format=openapi`,
    configLang: "url",
    configLabel: "OpenAPI Specification URL",
  },
  {
    id: "grok",
    name: "Grok",
    vendor: "xAI",
    protocol: "MCP (native)",
    description: "Grok is a host. Tools it connects are reported into Spine and shown on the workbench. Credentials stay with Grok.",
    steps: [
      "In Grok, add SpineWorkspace as an MCP server using the snippet below",
      "Connect the tools Grok should use",
      "Grok reports those tools. The workbench shows them as Grok-owned connections",
    ],
    configFn: (url: string, key: string) =>
      JSON.stringify(
        {
          mcpServers: {
            spineworkspace: {
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${key}` },
            },
          },
        },
        null,
        2
      ),
    configLang: "json",
    configLabel: "Grok MCP Config (.grok/mcp.json)",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    vendor: "Perplexity AI",
    protocol: "MCP (HTTP SSE)",
    description: "Connect Perplexity research models to governed business context.",
    steps: [
      "Configure external MCP connector in Perplexity workspace settings",
      "Specify endpoint URL with Bearer token authentication",
      "Enable SpineWorkspace tool delegation for research turns",
    ],
    configFn: (url: string, key: string) =>
      `{\n  "endpoint": "${url}/api/mcp",\n  "auth": "Bearer ${key}"\n}`,
    configLang: "json",
    configLabel: "Perplexity Connection Config",
  },
  {
    id: "custom",
    name: "Custom Client",
    vendor: "Any MCP Client",
    protocol: "MCP JSON-RPC 2.0",
    description: "Direct JSON-RPC 2.0 endpoint for custom agents, CLI tools, and automation workers.",
    steps: [
      "Send POST requests to /api/mcp with Content-Type: application/json",
      "Include Authorization: Bearer <api-key> header",
      "Send JSON-RPC 2.0 method 'tools/list' or 'tools/call'",
    ],
    configFn: (url: string, key: string) =>
      `curl -X POST ${url}/api/mcp \\\n  -H "Content-Type: application/json" \\\n  -H "Authorization: Bearer ${key}" \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
    configLang: "bash",
    configLabel: "cURL JSON-RPC Example",
  },
];

function CopyButton({
  text,
  className,
  testId = "copy-config-btn",
}: {
  text: string;
  className?: string;
  testId?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className={cn("h-7 px-2 text-xs gap-1.5 transition-colors", className)}
      data-testid={testId}
      aria-label="Copy configuration"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-500" />
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3 text-muted-foreground" />
          <span>Copy</span>
        </>
      )}
    </Button>
  );
}

export function TwinMcpHubTab() {
  const [selectedPlatform, setSelectedPlatform] = useState<AiPlatformConfig["id"]>("claude");
  const [apiKey, setApiKey] = useState("<YOUR_SPINEWORKSPACE_TOKEN>");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<"all" | "read" | "write">("all");
  const [expandedTool, setExpandedTool] = useState<string | null>(null);
  const [expandedSteps, setExpandedSteps] = useState(false);

  const serverUrl =
    typeof window !== "undefined" && window.location.origin
      ? window.location.origin
      : "https://app.spineworkspace.com";

  const mcpEndpoint = `${serverUrl}/api/mcp`;

  const activePlatform = useMemo(() => {
    return AI_PLATFORMS.find((p) => p.id === selectedPlatform) || AI_PLATFORMS[0];
  }, [selectedPlatform]);

  const activeConfigSnippet = useMemo(() => {
    return activePlatform.configFn(serverUrl, apiKey);
  }, [activePlatform, serverUrl, apiKey]);

  // Categories for filtering
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const tool of MCP_29_TOOLS_CATALOG) {
      set.add(tool.category);
    }
    return Array.from(set);
  }, []);

  // Filter tools
  const filteredTools = useMemo(() => {
    return MCP_29_TOOLS_CATALOG.filter((tool) => {
      if (selectedCategory !== "all" && tool.category !== selectedCategory) {
        return false;
      }
      if (selectedType !== "all" && tool.accessType !== selectedType) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tool.name.toLowerCase().includes(q) ||
          tool.description.toLowerCase().includes(q) ||
          tool.category.toLowerCase().includes(q) ||
          tool.parameters.some((p) => p.name.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [searchQuery, selectedCategory, selectedType]);

  return (
    <div className="flex flex-col gap-8" data-testid="twin-mcp-hub-tab">
      {/* Header & Hero */}
      <div className="flex flex-col gap-3">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />
          Model Context Protocol (MCP) Fabric · 29 Ratified Verbs
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Connect any AI to your Spine
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          One standardized MCP endpoint provides Claude, Cursor, ChatGPT, Perplexity, and custom agents
          with governed, tenant-isolated access to your business context.
        </p>

        {/* Endpoint Box */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/80 bg-muted/40 p-3 font-mono text-xs max-w-2xl">
          <span className="text-muted-foreground font-medium">MCP Endpoint:</span>
          <span className="text-foreground font-semibold flex-1 truncate">{mcpEndpoint}</span>
          <CopyButton text={mcpEndpoint} testId="copy-endpoint-btn" />
        </div>
      </div>

      {/* Interactive Client Configuration Generator */}
      <Card className="border-border/80 bg-card/60" data-testid="client-config-generator-card">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Terminal className="h-4 w-4 text-primary" />
                <span>Interactive Client Configuration Generator</span>
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Generate instant, copy-ready configuration files for your preferred AI client.
              </CardDescription>
            </div>

            {/* Platform Selector Tabs */}
            <div className="flex flex-wrap gap-1 p-1 rounded-lg border border-border/60 bg-muted/30 text-xs">
              {AI_PLATFORMS.map((platform) => (
                <button
                  key={platform.id}
                  type="button"
                  onClick={() => setSelectedPlatform(platform.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                    selectedPlatform === platform.id
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  data-testid={`platform-tab-${platform.id}`}
                >
                  {platform.name}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-1">
          {/* API Key Input */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 max-w-xl">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
              <Key className="h-3.5 w-3.5 text-primary" />
              <span>Bearer API Key:</span>
            </div>
            <Input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="spineworkspace_live_sk_..."
              className="h-8 text-xs font-mono"
              data-testid="api-key-input"
            />
          </div>

          {/* Config Snippet Box with Copy Button */}
          <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/80 px-4 py-2 bg-muted/60">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-foreground">
                  {activePlatform.configLabel}
                </span>
                <Badge variant="outline" className="text-[10px] font-mono uppercase">
                  {activePlatform.protocol}
                </Badge>
              </div>
              <CopyButton text={activeConfigSnippet} testId="copy-config-btn" />
            </div>
            <pre className="p-4 text-xs font-mono leading-relaxed text-foreground overflow-x-auto bg-background/50">
              <code>{activeConfigSnippet}</code>
            </pre>
          </div>

          {/* Setup Instructions Accordion */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setExpandedSteps((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
              data-testid="toggle-steps-btn"
            >
              {expandedSteps ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              <span>{expandedSteps ? "Hide" : "Show"} step-by-step setup instructions for {activePlatform.name}</span>
            </button>

            {expandedSteps && (
              <ol className="mt-3 space-y-2 pl-4 border-l-2 border-primary/30 text-xs text-muted-foreground">
                {activePlatform.steps.map((step, idx) => (
                  <li key={idx} className="leading-relaxed">
                    <span className="font-semibold text-foreground mr-1.5">{idx + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Semantic MCP Tools Catalog (29 Ratified Tools) */}
      <section className="space-y-4" data-testid="mcp-tools-catalog-section">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-border/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" />
                <span>Semantic MCP Tools Catalog</span>
              </h2>
              <Badge variant="secondary" className="text-xs font-mono">
                {MCP_29_TOOLS_CATALOG.length} Ratified
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Governed verbs exposed to AI counterparts. Safe reads execute immediately; mutations require human signoff.
            </p>
          </div>

          {/* Read vs Write Legend */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Read (27 Safe)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Write (2 Governed HITL)
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search 29 semantic tools, parameters, descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-9"
              data-testid="tool-search-input"
            />
          </div>

          {/* Type Filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Button
              type="button"
              variant={selectedType === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("all")}
              className="h-8 text-xs"
              data-testid="type-filter-all"
            >
              All ({MCP_29_TOOLS_CATALOG.length})
            </Button>
            <Button
              type="button"
              variant={selectedType === "read" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("read")}
              className="h-8 text-xs gap-1.5"
              data-testid="type-filter-read"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
              <span>Read (27)</span>
            </Button>
            <Button
              type="button"
              variant={selectedType === "write" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType("write")}
              className="h-8 text-xs gap-1.5"
              data-testid="type-filter-write"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              <span>Write (2)</span>
            </Button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1 text-xs" data-testid="category-pills">
          <Button
            type="button"
            variant={selectedCategory === "all" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
            className="h-7 text-[11px] px-2.5"
            data-testid="category-filter-all"
          >
            All Categories
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              type="button"
              variant={selectedCategory === cat ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setSelectedCategory(selectedCategory === cat ? "all" : cat)}
              className="h-7 text-[11px] px-2.5"
              data-testid={`category-filter-${cat}`}
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Tools List */}
        <div className="grid grid-cols-1 gap-2.5" data-testid="tools-catalog-list">
          {filteredTools.map((tool) => {
            const isExpanded = expandedTool === tool.name;
            const isWrite = tool.accessType === "write";

            return (
              <Card
                key={tool.name}
                className={cn(
                  "border transition-all",
                  isWrite ? "border-amber-500/30 bg-amber-50/10 dark:bg-amber-950/10" : "border-border/80 bg-card/60"
                )}
                data-testid={`mcp-tool-card-${tool.name}`}
              >
                <div className="p-3 sm:p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <code className="font-mono text-xs font-bold text-foreground">
                          {tool.name}
                        </code>
                        <Badge
                          variant={isWrite ? "default" : "secondary"}
                          className={cn(
                            "text-[10px] uppercase font-mono px-1.5 py-0",
                            isWrite
                              ? "bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 hover:bg-amber-500/30"
                              : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20"
                          )}
                          data-testid={`badge-access-${tool.name}`}
                        >
                          {isWrite ? "Write · Approval Required" : "Read · Safe"}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] text-muted-foreground border-border/60">
                          {tool.category}
                        </Badge>
                      </div>

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {tool.description}
                      </p>
                    </div>

                    {/* Expand Arguments Button */}
                    {tool.parameters.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedTool(isExpanded ? null : tool.name)}
                        className="h-7 px-2 text-xs gap-1 shrink-0 text-muted-foreground hover:text-foreground"
                        data-testid={`expand-args-${tool.name}`}
                      >
                        <span>{tool.parameters.length} arg{tool.parameters.length > 1 ? "s" : ""}</span>
                        {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </Button>
                    )}
                  </div>

                  {/* Schema Arguments Details */}
                  {isExpanded && tool.parameters.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/60 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Schema Arguments:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {tool.parameters.map((param) => (
                          <div
                            key={param.name}
                            className="p-2 rounded-lg border border-border/60 bg-muted/30 space-y-0.5"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-primary font-semibold text-[11px]">
                                {param.name}
                              </span>
                              <span className="font-mono text-[10px] text-muted-foreground">
                                ({param.type})
                              </span>
                              {param.required && (
                                <Badge variant="destructive" className="text-[9px] px-1 py-0 uppercase">
                                  Required
                                </Badge>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-snug">
                              {param.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}

          {filteredTools.length === 0 && (
            <div className="p-8 text-center border border-dashed rounded-xl text-muted-foreground text-xs">
              No semantic tools found matching &ldquo;{searchQuery}&rdquo;.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
