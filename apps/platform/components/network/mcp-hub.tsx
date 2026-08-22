"use client";

import { useState, useEffect } from "react";
import { Check, Copy, ExternalLink, ChevronDown, ChevronUp, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getConnectorLogo } from "@/lib/connector-logos";
import type { SpineTool } from "@/lib/types";

function useSpineTools() {
  const [tools, setTools] = useState<SpineTool[]>([]);
  useEffect(() => {
    fetch("/api/v1/connectors/mcp-pool", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { tools: [] }))
      .then((body) => setTools(Array.isArray(body.tools) ? body.tools : []))
      .catch(() => setTools([]));
  }, []);
  return tools;
}

// ─── AI platform connection data ─────────────────────────────────────────────

const AI_PLATFORMS = [
  {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    abbr: "CL",
    color: "#D4A574",
    bgColor: "bg-[#D4A574]",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Claude_Logo.svg/1024px-Claude_Logo.svg.png",
    status: "supported" as const,
    protocol: "MCP (native)",
    description:
      "Claude supports MCP natively. Add IntegrateWise as an MCP server in Claude Desktop or Claude.ai.",
    steps: [
      "Open Claude Desktop → Settings → Developer → MCP Servers",
      'Click "Add server" and paste the server URL below',
      "Add your API key as the Bearer token",
      "Reload Claude — you will see IntegrateWise tools in the tool selector",
    ],
    configFn: (url: string, key: string) =>
      JSON.stringify(
        {
          mcpServers: {
            integratewise: {
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${key}` },
            },
          },
        },
        null,
        2
      ),
    configLang: "json",
    configLabel: "Config snippet",
  },
  {
    id: "cursor",
    name: "Cursor",
    vendor: "Anysphere",
    abbr: "CR",
    color: "#2D8CFF",
    bgColor: "bg-[#2D8CFF]",
    logo: "https://www.cursor.com/favicon.ico",
    status: "supported" as const,
    protocol: "MCP (native)",
    description: "Cursor supports MCP servers. Add IntegrateWise to your .cursor/mcp.json.",
    steps: [
      "Open your project's .cursor/ directory (or ~/.cursor/)",
      "Create or edit mcp.json with the config snippet below",
      "Restart Cursor — IW tools appear in the Composer tool panel",
    ],
    configFn: (url: string, key: string) =>
      JSON.stringify(
        {
          mcpServers: {
            integratewise: {
              url: `${url}/api/mcp`,
              headers: { Authorization: `Bearer ${key}` },
            },
          },
        },
        null,
        2
      ),
    configLang: "json",
    configLabel: "Config snippet",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    abbr: "GP",
    color: "#10A37F",
    bgColor: "bg-[#10A37F]",
    logo: "https://cdn.worldvectorlogo.com/logos/openai-2.svg",
    status: "supported" as const,
    protocol: "ChatGPT Plugin",
    description:
      "ChatGPT supports custom plugins via OpenAI Plugin manifest. Point it at the manifest URL below.",
    steps: [
      'Open ChatGPT → Plugins → Plugin store → "Develop your own plugin"',
      "Paste the Plugin manifest URL below into the domain field",
      "Follow the OAuth / API key flow to authenticate",
      "The IntegrateWise plugin will appear in your plugin selector",
    ],
    configFn: (url: string) => `${url}/.well-known/ai-plugin.json`,
    configLang: "text",
    configLabel: "Plugin manifest URL",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    vendor: "Perplexity AI",
    abbr: "PX",
    color: "#1FB8CD",
    bgColor: "bg-[#1FB8CD]",
    logo: "https://upload.wikimedia.org/wikipedia/commons/5/5a/Perplexity_AI_logo.svg",
    status: "coming" as const,
    protocol: "MCP (planned)",
    description:
      "Perplexity MCP support is in development. The endpoint is ready — connection will work when Perplexity activates their MCP runtime.",
    steps: [
      "MCP runtime support pending from Perplexity",
      "The IntegrateWise MCP endpoint is already live at /api/mcp",
      "Check back or use the REST API directly in the meantime",
    ],
    configFn: (url: string) => `${url}/api/mcp`,
    configLang: "text",
    configLabel: "MCP endpoint",
  },
  {
    id: "custom",
    name: "Custom Client",
    vendor: "Any MCP Client",
    abbr: "{}",
    color: "#6b7280",
    bgColor: "bg-[#6b7280]",
    status: "supported" as const,
    protocol: "MCP JSON-RPC 2.0",
    description: "Any MCP-compatible client can connect. Use the JSON-RPC 2.0 endpoint directly.",
    steps: [
      "Send a POST to /api/mcp with Content-Type: application/json",
      "Include Authorization: Bearer iw_<tenantId>_<secret> header",
      'Call method: "tools/list" to enumerate all Spine verbs',
      'Call method: "tools/call" with { name, arguments } to execute any tool',
    ],
    configFn: (url: string) =>
      `curl -X POST ${url}/api/mcp \\\n  -H "Content-Type: application/json" \\\n  -H "Authorization: Bearer iw_YOUR_TENANT_ID_YOUR_SECRET" \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
    configLang: "bash",
    configLabel: "cURL example",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="flex items-center gap-1.5 rounded px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      aria-label="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check className="size-3 text-success" />
          <span className="text-success">Copied</span>
        </>
      ) : (
        <>
          <Copy className="size-3" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-muted">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <span className="font-mono text-[10px] text-muted-foreground">{language}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-3 text-xs font-mono leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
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
  const config = platform.configFn(serverUrl, apiKey);
  const isSupported = platform.status === "supported";

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-card${
        !isSupported ? " opacity-70" : ""
      }`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {platform.logo ? (
            <img
              src={platform.logo}
              alt={platform.name}
              className="size-9 shrink-0 rounded-lg object-contain"
              loading="lazy"
              crossOrigin="anonymous"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          <div
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-white text-xs font-bold ${platform.bgColor} ${platform.logo ? "hidden" : ""}`}
            aria-hidden="true"
          >
            {platform.abbr}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold flex items-center gap-1.5">
                {platform.logo && (
                  <img
                    src={platform.logo}
                    alt=""
                    className="h-4 w-4 object-contain rounded"
                    loading="lazy"
                    crossOrigin="anonymous"
                  />
                )}
                {platform.name}
              </span>
              <span className="text-xs text-muted-foreground">{platform.vendor}</span>
              <span
                className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  isSupported ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                }`}
              >
                {isSupported ? "Live" : "Coming soon"}
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground">{platform.protocol}</span>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{platform.description}</p>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          disabled={!isSupported}
          className="mt-3 flex items-center gap-1 text-xs text-primary hover:underline disabled:pointer-events-none disabled:opacity-50"
        >
          {open ? "Hide" : "Show"} connection steps
          {open ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
        </button>
      </div>

      {open && (
        <div className="space-y-4 border-t border-border bg-muted/20 px-4 pb-4 pt-4">
          <ol className="space-y-2">
            {platform.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {platform.configLabel}
            </p>
            <CodeBlock code={config} language={platform.configLang} />
          </div>
        </div>
      )}
    </div>
  );
}

function ToolRow({ tool }: { tool: SpineTool }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <button
        type="button"
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50"
        onClick={() => setOpen((v) => !v)}
      >
        <code className="shrink-0 font-mono text-xs font-medium text-primary">{tool.name}</code>
        <span
          className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${
            tool.badge === "write" ? "bg-amber-500/15 text-amber-500" : "bg-primary/10 text-primary"
          }`}
        >
          {tool.badge}
        </span>
        <span className="flex-1 truncate text-xs text-muted-foreground">{tool.description}</span>
        {open ? (
          <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        )}
      </button>
      {open && (
        <div className="space-y-3 border-t border-border bg-muted/30 px-4 pb-4 pt-3">
          <p className="text-xs text-muted-foreground">{tool.description}</p>
          <div>
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Example arguments
            </p>
            <CodeBlock code={tool.example} language="json" />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function McpHub() {
  const spineTools = useSpineTools();
  const [apiKey, setApiKey] = useState("iw_YOUR_TENANT_ID_YOUR_SECRET");
  const serverUrl =
    typeof window !== "undefined" ? window.location.origin : "https://integratewise.ai";
  const mcpEndpoint = `${serverUrl}/api/mcp`;

  return (
    <div className="flex flex-col gap-8 p-4 sm:p-6">
      {/* Back link */}
      <Link
        href="/network"
        className="flex w-fit items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to Network
      </Link>

      {/* Hero */}
      <div className="flex flex-col gap-3">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-3 py-1 text-xs font-medium text-primary">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />
          MCP Pool — Live
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-balance">
          Connect any AI to your Spine
        </h1>
        <p className="max-w-lg text-sm leading-relaxed text-muted-foreground text-balance">
          One MCP connection gives Claude, ChatGPT, Cursor, and any AI tool access to all your
          business data — governed, de-duplicated, source-agnostic. Truth you own. AI you rent.
        </p>

        {/* Endpoint pill */}
        <div className="flex items-center gap-2 self-start rounded-lg border border-border bg-muted px-3 py-2 font-mono text-xs">
          <span className="text-muted-foreground">MCP endpoint</span>
          <span className="text-foreground">{mcpEndpoint}</span>
          <CopyButton text={mcpEndpoint} />
        </div>
      </div>

      {/* API key configurator */}
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Your API key</h2>
        <p className="text-xs text-muted-foreground">
          Paste your IntegrateWise API key — connection snippets below update automatically.
        </p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="iw_YOUR_TENANT_ID_YOUR_SECRET"
            className="flex-1 rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label="API key"
          />
          <a
            href="/settings/api-keys"
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Get key
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* AI platform cards */}
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Connect your AI tool</h2>
        <p className="text-xs text-muted-foreground">
          Step-by-step connection instructions for each AI platform.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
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
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">
          Spine-native tool reference
          <span className="ml-2 font-mono text-[11px] font-normal text-muted-foreground">
            {spineTools.length} tools
          </span>
        </h2>
        <p className="text-xs text-muted-foreground">
          These are the only verbs the AI ever calls. No vendor APIs, no per-system integrations —
          just governed Spine verbs over everything.
        </p>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary/50" />
            read — safe, never modifies data
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500/50" />
            write — goes through HITL governance before reaching Spine
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {spineTools.map((tool) => (
            <ToolRow key={tool.name} tool={tool} />
          ))}
        </div>
      </section>

      {/* Architecture callout */}
      <section className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-5">
        <h2 className="text-sm font-semibold">Why one connection works</h2>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          The AI runtime never touches your source systems. When Claude calls{" "}
          <code className="font-mono text-primary">spine.query</code>, the MCP Pool routes through
          the IntegrateWise Gateway → Integration Manager → Fortress Spine. The data returned is
          canonical — de-duplicated, governed, and provenance-tracked regardless of whether it
          originated from HubSpot, Salesforce, a CSV, or any other connector. You own the truth. The
          AI is rented cognition calling your governed API.
        </p>
        <div className="mt-4 space-y-1 font-mono text-[11px] text-muted-foreground">
          <div>Claude / ChatGPT / Cursor</div>
          <div className="pl-4 text-primary/60">↓ MCP protocol</div>
          <div className="pl-4">mcp.integratewise.ai (one connection)</div>
          <div className="pl-8 text-primary/60">↓ Gateway + Integration Manager</div>
          <div className="pl-8">Fortress Spine (canonical truth)</div>
          <div className="pl-12 text-primary/60">
            {"← HubSpot, Salesforce, Slack, Calendar, Docs..."}
          </div>
        </div>
      </section>
    </div>
  );
}
