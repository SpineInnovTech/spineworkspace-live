"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Data — AI runtimes and how to connect them
// ---------------------------------------------------------------------------

const AI_PLATFORMS = [
  {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    logo: "C",
    logoColor: "bg-orange-500",
    status: "supported",
    protocol: "MCP (native)",
    description:
      "Claude supports MCP natively. Add SpineWorkspace as an MCP server in Claude Desktop or Claude.ai.",
    steps: [
      "Open Claude Desktop → Settings → Developer → MCP Servers",
      'Click "Add server" and paste the server URL below',
      "Add your API key as the Bearer token",
      "Reload Claude — you will see SpineWorkspace tools in the tool selector",
    ],
    configKey: "claude_desktop",
    configTemplate: (url: string, apiKey: string) =>
      JSON.stringify(
        {
          mcpServers: {
            spineworkspace: {
              command: "node",
              args: [],
              env: {},
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${apiKey}` },
            },
          },
        },
        null,
        2
      ),
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    logo: "G",
    logoColor: "bg-emerald-600",
    status: "supported",
    protocol: "ChatGPT Plugin",
    description:
      "ChatGPT supports custom plugins via OpenAI Plugin manifest. Point it at the manifest URL below.",
    steps: [
      'Open ChatGPT → Plugins → Plugin store → "Develop your own plugin"',
      "Paste the Plugin manifest URL below into the domain field",
      "Follow the OAuth / API key flow to authenticate",
      "The SpineWorkspace plugin will appear in your plugin selector",
    ],
    configKey: "chatgpt_plugin",
    configTemplate: (url: string) => `${url}/.well-known/ai-plugin.json`,
  },
  {
    id: "cursor",
    name: "Cursor",
    vendor: "Anysphere",
    logo: "C",
    logoColor: "bg-blue-600",
    status: "supported",
    protocol: "MCP (native)",
    description: "Cursor supports MCP servers. Add SpineWorkspace to your .cursor/mcp.json.",
    steps: [
      "Open your project's .cursor/ directory (or ~/.cursor/)",
      "Create or edit mcp.json with the config snippet below",
      "Restart Cursor — IW tools appear in the Composer tool panel",
    ],
    configKey: "cursor",
    configTemplate: (url: string, apiKey: string) =>
      JSON.stringify(
        {
          mcpServers: {
            spineworkspace: {
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${apiKey}` },
            },
          },
        },
        null,
        2
      ),
  },
  {
    id: "grok",
    name: "Grok",
    vendor: "xAI",
    logo: "G",
    logoColor: "bg-zinc-900",
    status: "supported",
    protocol: "MCP (native)",
    description:
      "Grok is a host. Tools connected there are reported into Spine and shown on the workbench. Grok keeps the credentials.",
    steps: [
      "Add SpineWorkspace to Grok's MCP config with the snippet below",
      "Connect the tools Grok should use",
      "Those tools show on the workbench as Grok-owned connections",
    ],
    configKey: "grok",
    configTemplate: (url: string, apiKey: string) =>
      JSON.stringify(
        {
          mcpServers: {
            spineworkspace: {
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${apiKey}` },
            },
          },
        },
        null,
        2
      ),
  },
  {
    id: "perplexity",
    name: "Perplexity",
    vendor: "Perplexity AI",
    logo: "P",
    logoColor: "bg-teal-600",
    status: "coming",
    protocol: "MCP (planned)",
    description:
      "Perplexity MCP support is in development. The endpoint is ready — connection will work when Perplexity activates their MCP runtime.",
    steps: [
      "MCP runtime support pending from Perplexity",
      "The SpineWorkspace MCP endpoint is already live at /api/mcp",
      "Check back or use the REST API directly in the meantime",
    ],
    configKey: "perplexity",
    configTemplate: (url: string) => `${url}/api/mcp`,
  },
  {
    id: "custom",
    name: "Custom Client",
    vendor: "Any MCP Client",
    logo: "{ }",
    logoColor: "bg-slate-600",
    status: "supported",
    protocol: "MCP JSON-RPC 2.0",
    description: "Any MCP-compatible client can connect. Use the JSON-RPC 2.0 endpoint directly.",
    steps: [
      "Send a POST to /api/mcp with Content-Type: application/json",
      "Include Authorization: Bearer iw_<tenantId>_<secret> header",
      'Call method: "tools/list" to enumerate all Spine verbs',
      'Call method: "tools/call" with { name, arguments } to execute any tool',
    ],
    configKey: "custom",
    configTemplate: (url: string) =>
      `curl -X POST ${url}/api/mcp \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer iw_YOUR_TENANT_ID_YOUR_SECRET" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
  },
];

// ---------------------------------------------------------------------------
// Tool definitions (mirrored from server for display)
// ---------------------------------------------------------------------------

const TOOLS = [
  {
    name: "spine.query",
    badge: "read",
    description:
      "Query canonical entities from the Spine — deals, accounts, contacts, tasks, meetings, and more. Returns governed, de-duplicated records regardless of source system.",
    example: '{"entity": "deals", "filters": {"status": "active"}, "limit": 10}',
  },
  {
    name: "spine.search",
    badge: "read",
    description:
      "Semantic search across all Spine entities using natural language. Returns ranked results with provenance.",
    example: '{"query": "enterprise accounts at risk of churn this quarter"}',
  },
  {
    name: "entity.get",
    badge: "read",
    description:
      "Fetch complete details of a single Spine entity including relationships, timeline, and provenance chain.",
    example: '{"entity": "accounts", "id": "acc_123", "includeRelationships": true}',
  },
  {
    name: "memory.read",
    badge: "read",
    description:
      "Read working memory for the session — user context, active work items, recent decisions, org-level signals.",
    example: '{"scope": "all"}',
  },
  {
    name: "memory.propose",
    badge: "write",
    description:
      "Propose a write to Spine or working memory. All writes go through governance: proposal → triage → HITL approval → execution. Returns a proposalId.",
    example:
      '{"scope": "spine", "action": "update", "entity": "deals", "data": {"stage": "negotiation"}, "rationale": "Customer confirmed verbal agreement on pricing", "urgency": "normal"}',
  },
  {
    name: "inbox.list",
    badge: "read",
    description:
      "List items in the SpineWorkspace inbox — pending approvals, triage items, signals awaiting review, and proposals queued for HITL.",
    example: '{"filter": "pending", "type": "all", "limit": 20}',
  },
  {
    name: "connectors.status",
    badge: "read",
    description:
      "List connected systems and their sync status. Shows which source apps are feeding data into the Spine.",
    example: '{"filter": "connected", "category": "CRM"}',
  },
  {
    name: "twin.ask",
    badge: "read",
    description:
      "Ask the SpineWorkspace Twin a question about your business data. Answers are grounded in Spine records — all claims traceable.",
    example: '{"question": "Which deals closed last month and what were the key blockers?"}',
  },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
      aria-label={`Copy ${label || "to clipboard"}`}
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-500" />
          <span className="text-emerald-500">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          {label && <span>{label}</span>}
        </>
      )}
    </button>
  );
}

function CodeBlock({ code, language = "json" }: { code: string; language?: string }) {
  return (
    <div className="relative rounded-lg bg-muted border border-border overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <span className="text-xs text-muted-foreground font-mono">{language}</span>
        <CopyButton text={code} label="Copy" />
      </div>
      <pre className="overflow-x-auto p-4 text-xs font-mono text-foreground leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function ToolRow({ tool }: { tool: (typeof TOOLS)[number] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-accent/50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <code className="text-sm font-mono text-primary font-medium shrink-0">{tool.name}</code>
        <span
          className={cn(
            "text-xs font-medium px-1.5 py-0.5 rounded shrink-0",
            tool.badge === "write"
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              : "bg-primary/10 text-primary"
          )}
        >
          {tool.badge}
        </span>
        <span className="text-sm text-muted-foreground flex-1 truncate">{tool.description}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
        )}
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-border bg-muted/30">
          <p className="text-sm text-muted-foreground pt-3">{tool.description}</p>
          <div>
            <p className="text-xs text-muted-foreground mb-2 font-medium">Example arguments</p>
            <CodeBlock code={tool.example} language="json" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-2 font-medium">Full JSON-RPC call</p>
            <CodeBlock
              code={JSON.stringify(
                {
                  jsonrpc: "2.0",
                  id: 1,
                  method: "tools/call",
                  params: { name: tool.name, arguments: JSON.parse(tool.example) },
                },
                null,
                2
              )}
              language="json"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function PlatformCard({
  platform,
  serverUrl,
  apiKey,
}: {
  platform: (typeof AI_PLATFORMS)[number];
  serverUrl: string;
  apiKey: string;
}) {
  const [open, setOpen] = useState(false);
  const config = platform.configTemplate(serverUrl, apiKey);

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card overflow-hidden",
        platform.status === "coming" && "opacity-70"
      )}
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0",
              platform.logoColor
            )}
            aria-hidden="true"
          >
            {platform.logo}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-foreground">{platform.name}</h3>
              <span className="text-xs text-muted-foreground">{platform.vendor}</span>
              <span
                className={cn(
                  "ml-auto text-xs font-medium px-2 py-0.5 rounded-full",
                  platform.status === "supported"
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {platform.status === "supported" ? "Live" : "Coming soon"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{platform.protocol}</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-3">{platform.description}</p>

        <button
          className="mt-3 flex items-center gap-1 text-sm text-primary hover:underline"
          onClick={() => setOpen(!open)}
          disabled={platform.status !== "supported"}
        >
          {open ? "Hide" : "Show"} connection steps
          {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border px-5 pb-5 pt-4 space-y-4 bg-muted/20">
          <ol className="space-y-2">
            {platform.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground">
                {platform.id === "chatgpt"
                  ? "Plugin manifest URL"
                  : platform.id === "custom"
                    ? "cURL example"
                    : "Config snippet"}
              </p>
            </div>
            <CodeBlock
              code={config}
              language={
                platform.id === "custom"
                  ? "bash"
                  : platform.id === "chatgpt" || platform.id === "perplexity"
                    ? "text"
                    : "json"
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function MCPConnectionHub() {
  const [apiKey, setApiKey] = useState("iw_YOUR_TENANT_ID_YOUR_SECRET");
  const serverUrl =
    typeof window !== "undefined" ? window.location.origin : "https://spineworkspace.com";

  const mcpEndpoint = `${serverUrl}/api/mcp`;

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-6 py-12 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
            <span
              className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
              aria-hidden="true"
            />
            MCP Registry — Live
          </div>
          <h1 className="text-3xl font-bold text-foreground text-balance">
            Connect any AI to your Spine
          </h1>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto text-balance">
            One MCP connection gives Claude, ChatGPT, Cursor, and any AI tool access to all your
            business data — governed, de-duplicated, source-agnostic. Truth you own. AI you rent.
          </p>

          {/* MCP endpoint pill */}
          <div className="mt-6 inline-flex items-center gap-3 bg-muted border border-border rounded-lg px-4 py-2.5 font-mono text-sm">
            <span className="text-muted-foreground">MCP endpoint</span>
            <span className="text-foreground">{mcpEndpoint}</span>
            <CopyButton text={mcpEndpoint} />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 space-y-16">
        {/* API key configurator */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-1">Your API key</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Paste your SpineWorkspace API key here — the connection snippets below will update
            automatically.
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="iw_YOUR_TENANT_ID_YOUR_SECRET"
              className="flex-1 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label="API key"
            />
            <a
              href="/admin/api-keys"
              className="shrink-0 flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Get key
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* AI platforms */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-1">Connect your AI tool</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Step-by-step connection instructions for each AI platform.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {AI_PLATFORMS.map((platform) => (
              <PlatformCard
                key={platform.id}
                platform={platform}
                serverUrl={serverUrl}
                apiKey={apiKey}
              />
            ))}
          </div>
        </section>

        {/* Spine tool reference */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-1">
            Spine-native tool reference
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            These are the only verbs the AI ever calls. No vendor APIs, no per-system integrations —
            just governed Spine verbs over everything.
          </p>

          <div className="mb-4 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary/50" />
              read — safe, never modifies data
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500/50" />
              write — goes through HITL governance before reaching Spine
            </span>
          </div>

          <div className="space-y-2">
            {TOOLS.map((tool) => (
              <ToolRow key={tool.name} tool={tool} />
            ))}
          </div>
        </section>

        {/* Architecture callout */}
        <section className="rounded-xl border border-primary/20 bg-primary/5 px-6 py-6">
          <h2 className="font-semibold text-foreground mb-2">Why one connection works</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The AI runtime never touches your source systems. When Claude calls{" "}
            <code className="font-mono text-primary text-xs">spine.query</code>, the MCP Registry routes
            through the SpineWorkspace Gateway → Integration Manager → Fortress Spine. The data
            returned is canonical — de-duplicated, governed, and provenance-tracked regardless of
            whether it originated from HubSpot, Salesforce, a CSV, or any other connector. The AI
            gets a single, coherent view of your business. You own the truth. The AI is rented
            cognition calling your governed API.
          </p>
          <div className="mt-4 font-mono text-xs text-muted-foreground space-y-1">
            <div>Claude / ChatGPT / Cursor</div>
            <div className="pl-4 text-primary/60">↓ MCP protocol</div>
            <div className="pl-4">mcp.spineworkspace.com (one connection)</div>
            <div className="pl-8 text-primary/60">↓ Gateway + Integration Manager</div>
            <div className="pl-8">Fortress Spine (canonical truth)</div>
            <div className="pl-12 text-primary/60">
              ← HubSpot, Salesforce, Slack, Calendar, Docs...
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
