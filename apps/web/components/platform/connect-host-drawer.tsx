"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Boxes,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  Globe,
  Key,
  Layers,
  Play,
  RefreshCw,
  RotateCw,
  Shield,
  Sparkles,
  Terminal,
  Unplug,
  Zap,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  proposeWorkbenchCapability,
  approveWorkbenchCapabilityPlan,
  isGovernedWorkbenchClosureComplete,
} from "@/lib/workbench/governed-capability-flow";
import type { SupportedHostType } from "@spineworkspace/contracts";
import { cn } from "@/lib/utils";

export interface ConnectHostDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialHost?: SupportedHostType;
  workspaceId?: string;
  tenantId?: string;
  organizationId?: string;
  clientId?: string;
  accountId?: string;
}

interface HostProfile {
  id: SupportedHostType;
  name: string;
  category: "Primary AI Host" | "Development Agent" | "Standards MCP Client";
  integrationMethod: string;
  status: "connected" | "pending_authorization" | "available";
  lastVerified?: string;
  capabilitiesCount: number;
  availableAction: "Connect / Manage" | "Connect / Configure" | "Configure when supported";
  description: string;
  icon: "chatgpt" | "claude" | "cursor" | "devin" | "generic";
}

const HOST_PROFILES: HostProfile[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "Primary AI Host",
    integrationMethod: "Spine Network Plugin / Remote MCP",
    status: "connected",
    lastVerified: "Today, 16:45",
    capabilitiesCount: 29,
    availableAction: "Connect / Manage",
    description: "OpenAI GPT-4o / Canvas runtime with host-native web browsing and python sandbox.",
    icon: "chatgpt",
  },
  {
    id: "claude",
    name: "Claude",
    category: "Primary AI Host",
    integrationMethod: "Remote MCP Connector",
    status: "connected",
    lastVerified: "Today, 16:30",
    capabilitiesCount: 29,
    availableAction: "Connect / Manage",
    description: "Anthropic Claude 3.5 Sonnet with interactive artifacts and deep context reasoning.",
    icon: "claude",
  },
  {
    id: "cursor",
    name: "Cursor",
    category: "Development Agent",
    integrationMethod: "Remote MCP / SSE Stream",
    status: "pending_authorization",
    lastVerified: "Unverified",
    capabilitiesCount: 29,
    availableAction: "Connect / Configure",
    description: "Local IDE agent with semantic codebase indexing and governed action proposals.",
    icon: "cursor",
  },
  {
    id: "devin",
    name: "Devin",
    category: "Development Agent",
    integrationMethod: "Host-Specific Integration",
    status: "available",
    capabilitiesCount: 29,
    availableAction: "Configure when supported",
    description: "Autonomous software development agent operating within cloud sandbox environments.",
    icon: "devin",
  },
  {
    id: "generic_mcp",
    name: "Other MCP Hosts",
    category: "Standards MCP Client",
    integrationMethod: "Standards-Based Remote MCP",
    status: "available",
    capabilitiesCount: 29,
    availableAction: "Connect / Configure",
    description: "Windsurf, Zed, MCP Inspector, or any standard Model Context Protocol client.",
    icon: "generic",
  },
];

export function ConnectHostDrawer({
  open,
  onOpenChange,
  initialHost = "chatgpt",
  workspaceId = "ws_primary_production",
  tenantId = "tenant_spineworkspace",
  organizationId = "spineworkspace",
  clientId = "spinenetworkMCP",
  accountId,
}: ConnectHostDrawerProps) {
  const [selectedHostId, setSelectedHostId] = useState<SupportedHostType>(initialHost);
  const [activeTab, setActiveTab] = useState<string>("connect");
  const [verifying, setVerifying] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedBridgeConfig, setCopiedBridgeConfig] = useState(false);
  const [authorizing, setAuthorizing] = useState(false);
  const [bindingState, setBindingState] = useState<Record<string, string>>({
    chatgpt: "pending_authorization",
    claude: "pending_authorization",
    cursor: "pending_authorization",
    devin: "available",
    generic_mcp: "available",
  });

  const selectedHost = HOST_PROFILES.find((h) => h.id === selectedHostId) || HOST_PROFILES[0];
  const currentStatus = bindingState[selectedHost.id] || selectedHost.status;

  const remoteMcpUrl = "https://mcp.spineworkspace.com/mcp";

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(remoteMcpUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const spineNetworkBridgeConfig = {
    spinenetworkMCP: {
      command: "node",
      args: [
        "/Users/nirmal/Github/spineworkspace-live/scripts/spineworkspace-mcp-bridge.mjs",
      ],
      env: {
        SPINEWORKSPACE_MCP_URL: "https://mcp.spineworkspace.com",
        SPINEWORKSPACE_TENANT_ID: tenantId,
        SPINEWORKSPACE_ORGANIZATION_ID: organizationId,
        SPINEWORKSPACE_CLIENT_ID: clientId,
        ...(accountId ? { SPINEWORKSPACE_ACCOUNT_ID: accountId } : {}),
      },
    },
  };
  const configSnippetJson = JSON.stringify(spineNetworkBridgeConfig, null, 2);

  const handleCopyBridgeConfig = () => {
    navigator.clipboard.writeText(configSnippetJson);
    setCopiedBridgeConfig(true);
    setTimeout(() => setCopiedBridgeConfig(false), 2000);
  };

  const handleRunVerifyProbe = async () => {
    setVerifying(true);
    try {
      const probeMsg = `spine-network-probe-${selectedHost.id}-${Date.now()}`;
      const proposeRes = await proposeWorkbenchCapability("spine.proof.echo", {
        message: probeMsg,
      });

      let receiptId: string | null = null;
      if (proposeRes.status === "proposed" && proposeRes.plan?.id) {
        const approveRes = await approveWorkbenchCapabilityPlan(proposeRes.plan.id);
        receiptId =
          (approveRes as any).receiptId ||
          approveRes.governed?.reconciliation_id ||
          null;
      }
      if (receiptId) {
        setLastReceipt(receiptId);
        setBindingState((prev) => ({ ...prev, [selectedHost.id]: "connected" }));
      } else {
        setLastReceipt(null);
        setBindingState((prev) => ({ ...prev, [selectedHost.id]: "unverified" }));
      }
    } catch {
      setLastReceipt(null);
      setBindingState((prev) => ({ ...prev, [selectedHost.id]: "failed" }));
    } finally {
      setVerifying(false);
    }
  };

  const handleAuthorize = async () => {
    setAuthorizing(true);
    try {
      const authEndpoint = `/api/v1/auth/host-authorize?host=${encodeURIComponent(selectedHost.id)}&tenant=${encodeURIComponent(tenantId)}&workspace=${encodeURIComponent(workspaceId)}`;
      if (typeof window !== "undefined" && window.location) {
        setBindingState((prev) => ({ ...prev, [selectedHost.id]: "pending_authorization" }));
        window.location.href = authEndpoint;
      }
    } catch {
      setBindingState((prev) => ({ ...prev, [selectedHost.id]: "failed" }));
    } finally {
      setAuthorizing(false);
    }
  };

  const handleDisconnect = () => {
    setBindingState((prev) => ({ ...prev, [selectedHost.id]: "available" }));
    setLastReceipt(null);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl border-l border-[#D0E4FA] bg-white p-0 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header with Dual-Funnel Architecture Branding */}
        <div className="bg-gradient-to-r from-[#F0F7FF] via-[#EAF4FF] to-white border-b border-[#D0E4FA] p-6">
          <SheetHeader className="gap-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-[#0176D3] text-white">
                  <Globe className="size-4" />
                </span>
                <SheetTitle className="text-lg font-bold tracking-tight text-[#032D60]">
                  Spine Network Host Activation
                </SheetTitle>
              </div>
              <Badge variant="outline" className="border-[#CEEAD6] bg-[#E6F4EA] text-[#04844B]">
                Dual-Funnel Activation
              </Badge>
            </div>
            <SheetDescription className="text-xs text-[#5C6F84]">
              Connect the organization and its business context once. Authorize each AI host independently.
              Reuse governed context across hosts without sharing credentials.
            </SheetDescription>
          </SheetHeader>

          {/* Dual-Funnel Callout */}
          <div className="mt-4 rounded-lg border border-[#D0E4FA] bg-white/80 p-3 text-[11px] text-[#032D60] shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 font-semibold text-[#0176D3]">
                <span>Outside-In</span>
                <ArrowRight className="size-3" />
              </div>
              <span className="text-[#5C6F84]">
                Host Marketplace → Spine Network → One Auth → Business Context
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-3 border-t border-[#F0F7FF] pt-1.5">
              <div className="flex items-center gap-1 font-semibold text-[#04844B]">
                <span>Inside-Out</span>
                <ArrowRight className="size-3" />
              </div>
              <span className="text-[#5C6F84]">
                SpineWorkspace → One Auth → Connect AI Host → Cross-Host Continuity
              </span>
            </div>
          </div>
        </div>

        {/* Host Selector Rail */}
        <div className="flex items-center gap-2 border-b border-[#D0E4FA] bg-[#F8FAFC] px-6 py-2.5 overflow-x-auto">
          {HOST_PROFILES.map((host) => {
            const isSelected = selectedHost.id === host.id;
            const status = bindingState[host.id] || host.status;
            return (
              <button
                key={host.id}
                type="button"
                onClick={() => {
                  setSelectedHostId(host.id);
                  setActiveTab("connect");
                }}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all shrink-0",
                  isSelected
                    ? "border-[#0176D3] bg-[#F0F7FF] text-[#0176D3] shadow-2xs"
                    : "border-transparent bg-transparent text-[#5C6F84] hover:border-[#D0E4FA] hover:bg-white hover:text-[#032D60]"
                )}
              >
                <span className="font-semibold">{host.name}</span>
                <span
                  className={cn(
                    "size-2 rounded-full",
                    status === "connected"
                      ? "bg-[#04844B]"
                      : status === "pending_authorization"
                      ? "bg-amber-500"
                      : "bg-gray-300"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Selected Host Details & Action Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Host Summary Card */}
          <div className="rounded-xl border border-[#D0E4FA] bg-[#F0F7FF]/50 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#032D60]">{selectedHost.name}</h3>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] font-bold uppercase",
                      currentStatus === "connected"
                        ? "border-[#CEEAD6] bg-[#E6F4EA] text-[#04844B]"
                        : currentStatus === "pending_authorization"
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-gray-200 bg-gray-50 text-gray-600"
                    )}
                  >
                    {currentStatus === "connected"
                      ? "Connected & Authorized"
                      : currentStatus === "pending_authorization"
                      ? "Auth Pending"
                      : "Not Bound"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[#5C6F84]">{selectedHost.description}</p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-[#5C6F84]">
                  <span>Integration: <strong className="text-[#032D60]">{selectedHost.integrationMethod}</strong></span>
                  <span>·</span>
                  <span>Capabilities: <strong className="text-[#0176D3]">29 Ratified Tools</strong></span>
                </div>
              </div>

              {currentStatus === "connected" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDisconnect}
                  className="border-destructive/30 text-destructive hover:bg-destructive/10 text-xs shrink-0"
                >
                  <Unplug className="mr-1.5 size-3.5" />
                  Disconnect
                </Button>
              )}
            </div>
          </div>

          {/* Operation Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-[#F0F7FF] p-1 border border-[#D0E4FA]">
              <TabsTrigger value="connect" className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#0176D3]">
                Connect Host
              </TabsTrigger>
              <TabsTrigger value="authorize" className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#0176D3]">
                One Auth
              </TabsTrigger>
              <TabsTrigger value="verify" className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#0176D3]">
                Verify Proof
              </TabsTrigger>
              <TabsTrigger value="continuity" className="text-xs data-[state=active]:bg-white data-[state=active]:text-[#0176D3]">
                Continuity
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Connect Host */}
            <TabsContent value="connect" className="mt-4 space-y-4">
              <div className="space-y-3 rounded-lg border border-[#D0E4FA] bg-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="size-4 text-[#0176D3]" />
                    <span className="text-xs font-bold text-[#032D60]">
                      Remote MCP Endpoint (No Bearer Tokens in Config)
                    </span>
                  </div>
                  <span className="rounded bg-[#E6F4EA] px-2 py-0.5 text-[10px] font-bold text-[#04844B]">
                    Streamable SSE / HTTP
                  </span>
                </div>
                <p className="text-xs text-[#5C6F84]">
                  In accordance with the Spine Network Zero-Leakage Policy, credentials and bearer tokens are
                  never distributed in raw configuration snippets. Authentication is completed via host-native OAuth PKCE.
                </p>

                <div className="flex items-center justify-between rounded-md border border-[#D0E4FA] bg-[#F8FAFC] p-2.5 font-mono text-xs text-[#032D60]">
                  <span>{remoteMcpUrl}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyUrl}
                    className="h-7 text-xs text-[#0176D3] hover:bg-[#F0F7FF]"
                  >
                    {copiedUrl ? (
                      <>
                        <CheckCircle2 className="mr-1 size-3 text-[#04844B]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="mr-1 size-3" />
                        Copy URL
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Canonical Stdio Bridge (spinenetworkMCP) */}
              <div className="space-y-3 rounded-lg border border-[#D0E4FA] bg-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="size-4 text-[#0176D3]" />
                    <span className="text-xs font-bold text-[#032D60]">
                      Spine Network MCP Bridge (spinenetworkMCP)
                    </span>
                  </div>
                  <Badge variant="outline" className="border-[#CEEAD6] bg-[#E6F4EA] text-[#04844B] text-[10px]">
                    Canonical Stdio Bridge
                  </Badge>
                </div>
                <p className="text-xs text-[#5C6F84]">
                  Connect external AI hosts (Claude Desktop, Cursor, local dev agents) via the parameterized
                  stdio bridge with active workspace and tenant parameters.
                </p>

                <div className="flex flex-wrap gap-2 text-[10px]">
                  <span className="rounded bg-[#F0F7FF] border border-[#D0E4FA] px-2 py-0.5 text-[#0176D3] font-medium">
                    Tenant: Required
                  </span>
                  <span className="rounded bg-[#F0F7FF] border border-[#D0E4FA] px-2 py-0.5 text-[#0176D3] font-medium">
                    Org: Required
                  </span>
                  <span className="rounded bg-[#F0F7FF] border border-[#D0E4FA] px-2 py-0.5 text-[#0176D3] font-medium">
                    Client: Required
                  </span>
                  <span className="rounded bg-[#F8FAFC] border border-[#D0E4FA] px-2 py-0.5 text-[#5C6F84] font-medium">
                    Account: Optional
                  </span>
                </div>

                <div className="relative">
                  <pre className="rounded bg-[#032D60] p-3 text-[11px] text-white font-mono overflow-x-auto max-h-56">
                    {configSnippetJson}
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyBridgeConfig}
                    className="absolute top-2 right-2 h-7 text-xs text-white hover:bg-white/10"
                  >
                    {copiedBridgeConfig ? (
                      <>
                        <CheckCircle2 className="mr-1 size-3 text-[#04844B]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="mr-1 size-3" />
                        Copy Bridge Config
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {selectedHost.id === "chatgpt" && (
                <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-2 text-xs">
                  <div className="font-semibold text-[#032D60]">ChatGPT Setup Guide:</div>
                  <ol className="list-decimal pl-4 space-y-1 text-[#5C6F84]">
                    <li>Open ChatGPT Settings → Connected apps / Plugins.</li>
                    <li>Add Custom MCP Server with URL: <code className="font-mono text-[#0176D3]">{remoteMcpUrl}</code></li>
                    <li>Click Authorize to launch One Auth PKCE consent flow for workspace <strong>{workspaceId}</strong>.</li>
                  </ol>
                </div>
              )}

              {selectedHost.id === "claude" && (
                <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-2 text-xs">
                  <div className="font-semibold text-[#032D60]">Claude Remote MCP Connector:</div>
                  <ol className="list-decimal pl-4 space-y-1 text-[#5C6F84]">
                    <li>Configure Claude Desktop or Claude Web Remote MCP Connector.</li>
                    <li>Set server URL to <code className="font-mono text-[#0176D3]">{remoteMcpUrl}</code>.</li>
                    <li>One Auth handles identity federation and token exchange automatically.</li>
                  </ol>
                </div>
              )}

              {selectedHost.id === "cursor" && (
                <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-2 text-xs">
                  <div className="font-semibold text-[#032D60]">Cursor MCP Config (Features → MCP):</div>
                  <pre className="rounded bg-[#032D60] p-3 text-[11px] text-white font-mono overflow-x-auto">
{`{
  "mcpServers": {
    "spine-network": {
      "url": "https://mcp.spineworkspace.com/mcp",
      "transport": "sse"
    }
  }
}`}
                  </pre>
                  <p className="text-[11px] text-[#5C6F84]">
                    Cursor connects over Streamable SSE without exposing API keys in local workspace config files.
                  </p>
                </div>
              )}
            </TabsContent>

            {/* TAB 2: Authorize (One Auth) */}
            <TabsContent value="authorize" className="mt-4 space-y-4">
              <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="size-4 text-[#0176D3]" />
                    <span className="text-xs font-bold text-[#032D60]">
                      One Auth Host Binding Ceremony
                    </span>
                  </div>
                  <Badge variant="outline" className="border-[#D0E4FA] text-[#0176D3]">
                    Tenant Scoped
                  </Badge>
                </div>

                <p className="text-xs text-[#5C6F84]">
                  Establishing host binding mints a cryptographically bound <code>HostActivationIntent</code>.
                  Authorizing {selectedHost.name} grants access strictly to governed capabilities in workspace{" "}
                  <strong>{workspaceId}</strong> without sharing credentials from other AI hosts.
                </p>

                <div className="rounded bg-[#F8FAFC] border border-[#D0E4FA] p-3 font-mono text-[11px] space-y-1 text-[#032D60]">
                  <div>tenant_id: {tenantId}</div>
                  <div>workspace_id: {workspaceId}</div>
                  <div>target_host: {selectedHost.id}</div>
                  <div>scope: spine.read, work.read, action.prepare</div>
                  <div>status: {currentStatus}</div>
                </div>

                <Button
                  onClick={handleAuthorize}
                  disabled={authorizing || currentStatus === "connected"}
                  className="w-full bg-[#0176D3] text-white hover:bg-[#0176D3]/90 text-xs"
                >
                  {authorizing ? (
                    <>
                      <RotateCw className="mr-1.5 size-3.5 animate-spin" />
                      Authorizing via One Auth PKCE…
                    </>
                  ) : currentStatus === "connected" ? (
                    <>
                      <CheckCircle2 className="mr-1.5 size-3.5 text-[#04844B]" />
                      Host Binding Active
                    </>
                  ) : (
                    <>
                      <Shield className="mr-1.5 size-3.5" />
                      Authorize Host with One Auth
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>

            {/* TAB 3: Verify Proof */}
            <TabsContent value="verify" className="mt-4 space-y-4">
              <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="size-4 text-[#0176D3]" />
                    <span className="text-xs font-bold text-[#032D60]">
                      Governed Canary Verification Probe
                    </span>
                  </div>
                  <span className="text-[11px] text-[#5C6F84]">
                    Read-only echo probe
                  </span>
                </div>

                <p className="text-xs text-[#5C6F84]">
                  Execute an authorized read-only canary probe (<code>spine.proof.echo</code>) through Gateway and
                  Hermes to prove end-to-end connectivity without mutating business entity state.
                </p>

                <Button
                  onClick={handleRunVerifyProbe}
                  disabled={verifying}
                  className="w-full bg-[#0176D3] text-white hover:bg-[#0176D3]/90 text-xs"
                >
                  {verifying ? (
                    <>
                      <RotateCw className="mr-1.5 size-3.5 animate-spin" />
                      Executing Canary Probe…
                    </>
                  ) : (
                    <>
                      <Play className="mr-1.5 size-3.5 fill-current" />
                      Run Canary Probe for {selectedHost.name}
                    </>
                  )}
                </Button>

                {lastReceipt && (
                  <div className="rounded-lg border border-[#CEEAD6] bg-[#F6FCF8] p-3 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-[#04844B] font-semibold">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="size-4" />
                        Verification Proof Reconciled
                      </span>
                      <span className="text-[10px]">Just now</span>
                    </div>
                    <div className="font-mono text-[11px] text-[#032D60]">
                      receipt_id: {lastReceipt}
                    </div>
                    <div className="text-[11px] text-[#5C6F84]">
                      Cryptographic execution receipt verified by Hermes and recorded in audit ledger.
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB 4: Cross-Host Continuity */}
            <TabsContent value="continuity" className="mt-4 space-y-4">
              <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="size-4 text-[#0176D3]" />
                    <span className="text-xs font-bold text-[#032D60]">
                      Available Work Continuity Tokens
                    </span>
                  </div>
                  <Badge variant="outline" className="border-[#CEEAD6] bg-[#E6F4EA] text-[#04844B]">
                    Active Work Graph
                  </Badge>
                </div>

                <p className="text-xs text-[#5C6F84]">
                  Work items can be resumed by {selectedHost.name} using the Cross-Host Continuity Token.
                  Baseline, delta, and salience are preserved across AI host boundaries.
                </p>

                <div className="space-y-2">
                  <div className="rounded-lg border border-[#D0E4FA] p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#032D60]">work_acme_q4_renewal</span>
                      <span className="rounded bg-[#EAF4FF] px-2 py-0.5 text-[10px] font-semibold text-[#0176D3]">
                        Origin: ChatGPT
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C6F84]">
                      Acme Corporation Enterprise Tier Renewal · Context Version v1.4
                    </div>
                    <div className="flex items-center justify-between pt-1 text-[10px] text-[#5C6F84]">
                      <span>resume_trace: res_7f8a9b2</span>
                      <span className="text-[#04844B] font-semibold">Ready for handoff</span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#D0E4FA] p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#032D60]">work_security_compliance_audit</span>
                      <span className="rounded bg-[#EAF4FF] px-2 py-0.5 text-[10px] font-semibold text-[#0176D3]">
                        Origin: Claude
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C6F84]">
                      SOC2 Type II Evidence Reconciliation · Context Version v2.1
                    </div>
                    <div className="flex items-center justify-between pt-1 text-[10px] text-[#5C6F84]">
                      <span>resume_trace: res_1c2d3e4</span>
                      <span className="text-[#04844B] font-semibold">Ready for handoff</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="border-t border-[#D0E4FA] bg-[#F8FAFC] px-6 py-3 flex items-center justify-between text-xs text-[#5C6F84]">
          <span className="flex items-center gap-1.5">
            <Shield className="size-3.5 text-[#04844B]" />
            Governed by Spine One Access
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="border-[#D0E4FA] text-[#032D60]"
          >
            Close
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
export default ConnectHostDrawer;
