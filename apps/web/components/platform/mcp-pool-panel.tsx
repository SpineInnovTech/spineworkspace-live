"use client";

import { useEffect, useState } from "react";
import type {
  WorkbenchMcpPoolEvidence,
  RatifiedToolSummary,
  DiscoveredEnvironmentSummary,
} from "@spineworkspace/contracts";
import { SPINE_NETWORK_RATIFIED_TOOLS } from "@spineworkspace/contracts";
import { PlatformSurfacePanel } from "@/components/platform/platform-surface-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  Copy,
  Terminal,
  Shield,
  ChevronDown,
  Info,
} from "lucide-react";

export function McpPoolPanel() {
  const [data, setData] = useState<WorkbenchMcpPoolEvidence | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "denied" | "error">("loading");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("continuity");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/workbench/mcp-pool", { credentials: "include" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          setState("denied");
          return;
        }
        if (!res.ok) {
          setState("error");
          return;
        }
        setData((await res.json()) as WorkbenchMcpPoolEvidence);
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const configSnippet = data?.spineNetworkMcp
    ? JSON.stringify(
        {
          mcpServers: {
            spinenetworkMCP: {
              command: "node",
              args: ["scripts/spineworkspace-mcp-bridge.mjs"],
              env: {
                SPINEWORKSPACE_MCP_URL: data.spineNetworkMcp.endpoint,
                SPINEWORKSPACE_TENANT_ID: data.spineNetworkMcp.tenantId ?? "{tenant_id}",
                SPINEWORKSPACE_ORGANIZATION_ID:
                  data.spineNetworkMcp.organizationId ?? "{organization_id}",
                SPINEWORKSPACE_CLIENT_ID: data.spineNetworkMcp.clientId ?? "{client_id}",
                ...(data.spineNetworkMcp.accountId
                  ? { SPINEWORKSPACE_ACCOUNT_ID: data.spineNetworkMcp.accountId }
                  : {}),
              },
            },
          },
        },
        null,
        2
      )
    : JSON.stringify(
        {
          mcpServers: {
            spinenetworkMCP: {
              command: "node",
              args: ["scripts/spineworkspace-mcp-bridge.mjs"],
              env: {
                SPINEWORKSPACE_MCP_URL: "https://mcp.spineworkspace.com",
                SPINEWORKSPACE_TENANT_ID: "{tenant_id}",
                SPINEWORKSPACE_ORGANIZATION_ID: "{organization_id}",
                SPINEWORKSPACE_CLIENT_ID: "{client_id}",
              },
            },
          },
        },
        null,
        2
      );

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(configSnippet).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  if (state === "loading") {
    return <p className="text-sm text-muted-foreground">Loading MCP registry evidence…</p>;
  }
  if (state === "denied") {
    return <p className="text-sm text-muted-foreground">Sign in to read MCP registry bindings.</p>;
  }
  if (state === "error" || !data) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          The MCP registry service did not respond. Invocation still requires a governed capability
          plan — not a browser tool call.
        </p>
        <PlatformSurfacePanel
          section="mcp-pool"
          empty="No MCP bindings are recorded for this tenant."
        />
      </div>
    );
  }

  const tools: readonly RatifiedToolSummary[] =
    data.ratifiedTools && data.ratifiedTools.length > 0
      ? data.ratifiedTools
      : SPINE_NETWORK_RATIFIED_TOOLS;

  const continuityTools = tools.filter((t) => t.category === "Continuity & Context");
  const businessContextTools = tools.filter(
    (t) => t.category === "Business Context & KPIs/Signals/Work"
  );
  const twinActionTools = tools.filter((t) => t.category === "Twin & Governed Actions");

  const environments: readonly DiscoveredEnvironmentSummary[] =
    data.discoveredEnvironments ?? [];

  return (
    <div className="space-y-6">
      <nav aria-label="MCP Registry" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["MCP Servers", "Registered endpoints and transports."],
          ["Tools", "Discovered tool names."],
          ["Capability mappings", "Tools mapped to canonical capabilities."],
          ["Runtime health", "Protocol version and runtime health."],
          ["Binding eligibility", "Open only while the ConnectionBinding is valid."],
        ].map(([title, detail]) => (
          <div key={title} className="rounded-lg border p-3">
            <h3 className="text-sm font-semibold">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
          </div>
        ))}
      </nav>

      {/* 1. Spine Network MCP Bridge Configuration */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="size-5 text-primary" aria-hidden="true" />
              <CardTitle className="text-base font-semibold">
                Spine Network MCP Bridge (spinenetworkMCP)
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="flex items-center gap-1.5"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="size-4 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-4" />
                    <span>Copy Configuration</span>
                  </>
                )}
              </Button>
            </div>
          </div>
          <CardDescription>
            Spine Network runtime endpoint. Provider accounts such as GitHub are connected in
            Connection Fabric, not from this pool.{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              {data.spineNetworkMcp?.endpoint ?? "https://mcp.spineworkspace.com"}
            </code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-md bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{configSnippet}</code>
          </pre>
        </CardContent>
      </Card>

      {/* 2. 29 Ratified Semantic Tools Grouped by Capability Plane */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">29 Ratified Semantic Tools</h3>
            <p className="text-xs text-muted-foreground">
              Authoritative semantic tools projecting the governed business graph and context over
              Spine Network MCP.
            </p>
          </div>
          <Badge variant="outline" className="font-mono text-xs">
            {tools.length} ratified tools
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger
              value="continuity"
              onClick={() => setActiveTab("continuity")}
              className="text-xs"
            >
              Continuity & Context ({continuityTools.length})
            </TabsTrigger>
            <TabsTrigger
              value="business-context"
              onClick={() => setActiveTab("business-context")}
              className="text-xs"
            >
              Business Context & Work ({businessContextTools.length})
            </TabsTrigger>
            <TabsTrigger
              value="twin-actions"
              onClick={() => setActiveTab("twin-actions")}
              className="text-xs"
            >
              Twin & Actions ({twinActionTools.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="continuity" className="mt-3">
            <div className="grid gap-2">
              {continuityTools.map((tool) => (
                <div
                  key={tool.name}
                  className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <code className="font-mono font-medium text-foreground">{tool.name}</code>
                    </div>
                    <p className="text-xs text-muted-foreground">{tool.description}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 text-[10px]">
                    Read-Only
                  </Badge>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="business-context" className="mt-3">
            <div className="grid gap-2">
              {businessContextTools.map((tool) => (
                <div
                  key={tool.name}
                  className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <code className="font-mono font-medium text-foreground">{tool.name}</code>
                    </div>
                    <p className="text-xs text-muted-foreground">{tool.description}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 text-[10px]">
                    Read-Only
                  </Badge>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="twin-actions" className="mt-3">
            <div className="grid gap-2">
              {twinActionTools.map((tool) => (
                <div
                  key={tool.name}
                  className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <code className="font-mono font-medium text-foreground">{tool.name}</code>
                    </div>
                    <p className="text-xs text-muted-foreground">{tool.description}</p>
                  </div>
                  {tool.requiresApproval ? (
                    <Badge variant="destructive" className="shrink-0 bg-amber-600 text-[10px] hover:bg-amber-600">
                      <Shield className="mr-1 size-3" />
                      Interactive Approval Required
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      Read-Only
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* 3. Connected Environments Discovered via Spine Network */}
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold">Connected Environments Discovered via Spine Network</h3>
          <p className="text-xs text-muted-foreground">
            Host runtimes discovered for this pool. SaaS providers such as GitHub stay on
            Connection Fabric. There is no provider connect action here.
          </p>
        </div>

        {/* Discovery ≠ Eligibility Callout */}
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-900 dark:text-amber-200">
          <Info className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="leading-relaxed">
            <strong className="font-semibold">Discovery ≠ Eligibility:</strong> Discovered host
            environments require authorized tenant bindings before execution.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {environments.map((env) => (
            <div key={env.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
              <div className="space-y-0.5">
                <p className="font-medium">{env.provider}</p>
                {env.category && (
                  <p className="text-xs text-muted-foreground">{env.category}</p>
                )}
              </div>
              <Badge
                variant={
                  env.status === "connected"
                    ? "default"
                    : env.status === "discovered"
                      ? "secondary"
                      : "outline"
                }
                className="capitalize text-[10px]"
              >
                {env.status.replace("_", " ")}
              </Badge>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Secondary Collapsible Audit Section for Registry Services */}
      <details className="rounded-lg border bg-muted/30 group">
        <summary className="flex cursor-pointer items-center justify-between p-3 text-left text-xs font-medium text-muted-foreground hover:text-foreground">
          <span>Registry Services & Capabilities (Audit Trail)</span>
          <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" />
        </summary>

        <div className="space-y-4 border-t p-4">
            <p className="text-xs text-muted-foreground">
              Read-only MCP Registry projection from Gateway. Registry healthy:{" "}
              {data.poolHealthy ? "yes" : "no"}. Generated{" "}
              {new Date(data.generatedAt).toLocaleString()}.
            </p>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold">Registered Services</h4>
              {data.services.length === 0 ? (
                <p className="text-xs text-muted-foreground">No sibling services recorded.</p>
              ) : (
                <ul className="divide-y rounded border text-xs">
                  {data.services.map((s) => (
                    <li key={s.id} className="px-3 py-1.5">
                      {s.name ?? s.id}
                      {s.healthy !== undefined
                        ? ` · ${s.healthy ? "healthy" : "degraded"}`
                        : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold">Capabilities</h4>
              {data.capabilities.length === 0 ? (
                <p className="text-xs text-muted-foreground">No capabilities registered.</p>
              ) : (
                <ul className="divide-y rounded border text-xs">
                  {data.capabilities.map((c) => (
                    <li
                      key={`${c.serviceId ?? "pool"}-${c.capability}`}
                      className="px-3 py-1.5 font-mono text-[11px]"
                    >
                      {c.capability}
                      {c.serviceId ? ` · ${c.serviceId}` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </details>

      </div>
    );
  }
