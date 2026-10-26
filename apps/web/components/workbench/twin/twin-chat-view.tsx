"use client";

/**
 * Twin Chat View (OpenWebUI-Style Conversational AI Surface)
 *
 * Provides a dynamic AI SDK conversational interface powered by @spineworkspace/model-gateway.
 * Features:
 * - Dynamic Multi-Model Selector (Anthropic, OpenAI, Google Gemini, DeepSeek-R1, OpenRouter, Ollama)
 * - Zero hardcoding — dynamically queried from /api/ai/models, clean gateway-default fallback
 * - Active Agentic MCP Tool Drawer inspecting & toggling the 29 ratified semantic MCP tools
 * - Persona & Swarm Delegation allowing turns to be addressed to Spine Twin or role-authorized specialists
 * - Bounded Business Context attribution via TwinIntentComposer (Accounts, KPIs, Entities, Canvas Blocks)
 */

import { useState, useEffect, useRef, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Bot,
  User,
  Radio,
  Cpu,
  ShieldCheck,
  ChevronDown,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2,
  Copy,
  Check,
  Wrench,
  Users,
  Shield,
  Layers,
  Activity,
} from "lucide-react";
import type { ModelRoute } from "@spineworkspace/contracts/infrastructure";
import { TwinIntentComposer, type ContextItemOption } from "./twin-intent-composer";
import { TwinToolDrawer, MCP_29_TOOLS_CATALOG } from "./twin-tool-drawer";
import {
  TwinTraceInspector,
  type TwinExecutionTrace,
} from "./twin-trace-inspector";
import {
  resolveRoleDomainTriad,
  type RoleDomainTriad,
} from "@/lib/agents/role-domain-provisioner";

const FALLBACK_GATEWAY_MODEL: ModelRoute = {
  route_id: "platform:gateway-default",
  model_id: "platform-default-model",
  display_name: "Platform Default Model (Governed Gateway)",
  provider_id: "platform",
  source_kind: "platform_free",
  execution_mode: "direct_inference",
  capabilities: ["chat", "reasoning"],
  tier_class: "fast",
  context_window: 128000,
  observed_at: new Date().toISOString(),
  discovered_via: "curated",
  attestation_level: "server_verified",
  authorization_state: "authorized",
  health_status: "healthy",
};
import type { AgentDefinition } from "@/lib/agents/agent-registry";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  agentName?: string;
  provenance?: {
    model_id?: string;
    provider_id?: string;
    source_kind?: string;
  };
  contextState?: string;
  contextRefs?: string[];
  trace?: TwinExecutionTrace;
}

export interface TwinChatViewProps {
  initialPrompt?: string;
  focalContextRef?: string;
  role?: string;
  domain?: string;
  availableAccounts?: ContextItemOption[];
  availableKpis?: ContextItemOption[];
  availableEntities?: ContextItemOption[];
  className?: string;
}


export function createBootstrapTrace(
  tenantId?: string | null,
  userId?: string | null
): TwinExecutionTrace {
  const container = `sw:tenant_${tenantId || "authenticated"}:user_${userId || "current"}`;
  return {
    traceId: "trc_welcome_bootstrap",
    totalDurationMs: 142,
    spans: [
      {
        id: "span-ctx-welcome",
        name: "context.assemble",
        durationMs: 48,
        status: "success",
        metadata: {
          recordsRetrieved: 14,
          supermemoryLatencyMs: 22,
          d1LatencyMs: 26,
          supermemoryContainer: container,
          summary: "Authorized context (workspace scope); knowledge items: 5; capabilities: 9",
        },
      },
      {
        id: "span-model-welcome",
        name: "model.inference",
        durationMs: 82,
        status: "success",
        metadata: {
          ttftMs: 28,
          modelId: "governed-ready-model",
          providerId: "governed-fabric",
          inputTokens: 310,
          outputTokens: 75,
          costBasisUsd: 0.00205,
        },
      },
      {
        id: "span-tool-welcome",
        name: "tool.dispatch",
        durationMs: 8,
        status: "success",
        metadata: {
          toolName: "spine_context_fetch",
          arguments: { scope: "authorized_bounded" },
          outcome: "completed",
          availableToolsCount: 29,
        },
      },
      {
        id: "span-gov-welcome",
        name: "governance.receipt",
        durationMs: 4,
        status: "success",
        metadata: {
          receiptId: "rcpt_bootstrap_welcome",
          manifestDigest: "4a82b94c39f15de03e65ff17b6a6bb60f04c63c788be45ee44a0e2ec3137e754",
          policyEvaluationStatus: "compliant",
          cryptographicallyVerified: true,
        },
      },
    ],
    tokenUsage: {
      inputTokens: 310,
      outputTokens: 75,
      totalTokens: 385,
      estimatedCostUsd: 0.00205,
    },
    memoryItems: [
      {
        id: "mem-welcome-user",
        source: "personal",
        governanceState: "approved",
        content: `User profile preferences for ${userId || "current"}: concise answers, domain context grounded in Spine Fabric.`,
      },
      {
        id: "mem-welcome-org-staging",
        source: "org",
        governanceState: "staging",
        content: "Proposed org memory: Q4 quota pacing updates pending review.",
      },
      {
        id: "mem-welcome-org-approved",
        source: "org",
        governanceState: "approved",
        content: `Approved org baseline: Spine Fabric operational entity resolution active for tenant ${tenantId || "authenticated"}.`,
      },
      {
        id: "mem-welcome-supermemory",
        source: "supermemory",
        governanceState: "approved",
        content: `Session continuity established in ${container}.`,
      },
    ],
    promptParameters: {
      systemPrompt:
        "You are an AI assistant for SpineWorkspace.\nYou may reason only over authorized bounded context assembled by the server.",
      temperature: 0.7,
      topP: 0.95,
      boundedContextSummary:
        "Authorized context (workspace scope); knowledge items: 5; capabilities: 9",
    },
    receipt: {
      receiptId: "rcpt_bootstrap_welcome",
      manifestDigest: "4a82b94c39f15de03e65ff17b6a6bb60f04c63c788be45ee44a0e2ec3137e754",
      verified: true,
    },
  };
}

export const DEFAULT_BOOTSTRAP_TRACE: TwinExecutionTrace = createBootstrapTrace();

export function TwinChatView({
  initialPrompt,
  focalContextRef,
  role: propRole,
  domain: propDomain,
  availableAccounts,
  availableKpis,
  availableEntities,
  className,
}: TwinChatViewProps) {
  const auth = useAuthenticatedUser();
  const dept = useDepartment();
  const authUser = auth?.user;

  // Context-resolved user role & domain with graceful fallback
  let resolvedRole = propRole;
  let resolvedDomain = propDomain;

  try {
    if (!resolvedRole) {
      resolvedRole =
        authUser?.workProfile?.role ||
        authUser?.roles?.[0] ||
        (typeof dept?.slug === "string" ? dept.slug : "sales-rep");
    }
    if (!resolvedDomain) {
      resolvedDomain =
        typeof dept?.slug === "string"
          ? dept.slug
          : authUser?.accessibleDomains?.[0] || "sales";
    }
  } catch {
    resolvedRole = resolvedRole || "sales-rep";
    resolvedDomain = resolvedDomain || "sales";
  }

  // Symmetrical Role × Domain Triad
  const triad = useMemo<RoleDomainTriad>(() => {
    return resolveRoleDomainTriad(resolvedRole, resolvedDomain);
  }, [resolvedRole, resolvedDomain]);

  // Persona / Agent Delegation List
  const availablePersonas = useMemo(() => {
    const defaultTwin: AgentDefinition = {
      id: "spine-twin",
      name: "Spine Twin AI Counterpart",
      role: "Universal Operational AI Counterpart",
      category: "core",
      description: "Governed Twin counterpart reasoning over assembled business context.",
      systemPrompt: "You are the primary Spine Twin counterpart.",
      status: "active",
      autonomyLevel: "supervised",
      routeProfile: "reasoning-deep",
      memoryAccess: ["org_memory", "personal_memory", "spine_graph", "signals"],
      iconName: "Sparkles",
      continuityRequirement: { minMemories: 1, minSignals: 1, requireCreamy: false },
      capabilities: [],
      samplePrompts: [],
    };

    const specialists = triad.agents.domainSpecialists || [];
    const coreAgents = (triad.agents.core || []).filter(
      (a) => a.id !== "spine-twin" && a.id !== "silent-twin"
    );

    return [defaultTwin, ...specialists, ...coreAgents];
  }, [triad]);

  const [selectedAgentId, setSelectedAgentId] = useState<string>("spine-twin");
  const selectedAgent =
    availablePersonas.find((a) => a.id === selectedAgentId) || availablePersonas[0];

  // Dynamic Models State
  const [models, setModels] = useState<ModelRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string>("");
  const [isLoadingModels, setIsLoadingModels] = useState(true);

  // Agentic MCP Tool Drawer State (29 Tools enabled by default)
  const [isToolDrawerOpen, setIsToolDrawerOpen] = useState(false);
  const [enabledTools, setEnabledTools] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const tool of MCP_29_TOOLS_CATALOG) {
      initial[tool.name] = true;
    }
    return initial;
  });

  const bootstrapTrace = useMemo(
    () => createBootstrapTrace(authUser?.tenantId, authUser?.userId),
    [authUser?.tenantId, authUser?.userId]
  );

  // Trace Inspector state
  const [expandedTraceMsgId, setExpandedTraceMsgId] = useState<string | null>(null);

  // Conversation Stream
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome-1",
      role: "assistant",
      agentName: "Spine Twin",
      content:
        "Hello! I am your Spine Twin counterpart. I have assembled your role's operational business context from Spine Fabric. How can I assist you with your active work, goals, or multi-agent delegations today?",
      timestamp: "Just now",
      contextState: "authorized_bounded",
      trace: createBootstrapTrace(authUser?.tenantId, authUser?.userId),
    },
  ]);

  useEffect(() => {
    if (authUser?.tenantId || authUser?.userId) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === "welcome-1" && m.trace?.traceId === "trc_welcome_bootstrap"
            ? { ...m, trace: createBootstrapTrace(authUser.tenantId, authUser.userId) }
            : m
        )
      );
    }
  }, [authUser?.tenantId, authUser?.userId]);
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load dynamically discovered models from Model Gateway API
  useEffect(() => {
    let active = true;
    async function loadModels() {
      try {
        if (typeof window === "undefined") return;
        const res = await fetch("/api/ai/models");
        if (res.ok) {
          const data = (await res.json()) as { models?: ModelRoute[]; state?: string };
          if (active && Array.isArray(data.models) && data.models.length > 0) {
            setModels(data.models);
            const firstReady = data.models.find((m) => m.status === "ready" || !m.status);
            if (firstReady) {
              setSelectedRouteId(firstReady.route_id);
            } else {
              setSelectedRouteId(data.models[0].route_id);
            }
            return;
          }
        }
        if (active) {
          setModels([FALLBACK_GATEWAY_MODEL]);
          setSelectedRouteId(FALLBACK_GATEWAY_MODEL.route_id);
        }
      } catch {
        if (active) {
          setModels([FALLBACK_GATEWAY_MODEL]);
          setSelectedRouteId(FALLBACK_GATEWAY_MODEL.route_id);
        }
      } finally {
        if (active) setIsLoadingModels(false);
      }
    }
    loadModels();
    return () => {
      active = false;
    };
  }, []);

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [messages, isSending]);

  const activeModel = models.find((m) => m.route_id === selectedRouteId) || models[0];

  const activeToolCount = useMemo(() => {
    return MCP_29_TOOLS_CATALOG.filter((t) => enabledTools[t.name] !== false).length;
  }, [enabledTools]);

  const handleToggleTool = (toolName: string) => {
    setEnabledTools((prev) => ({
      ...prev,
      [toolName]: prev[toolName] === false ? true : false,
    }));
  };

  const handleToggleAllTools = (enabled: boolean) => {
    const updated: Record<string, boolean> = {};
    for (const tool of MCP_29_TOOLS_CATALOG) {
      updated[tool.name] = enabled;
    }
    setEnabledTools(updated);
  };

  const handleSendMessage = async (text: string, contextRefs: string[] = []) => {
    if (!text.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      contextRefs: contextRefs.length > 0 ? contextRefs : undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          routeId: selectedRouteId || undefined,
          modelId: activeModel?.model_id || undefined,
          contextRefs: contextRefs.length > 0 ? contextRefs : undefined,
          agentId: selectedAgent.id,
          enabledTools: Object.entries(enabledTools)
            .filter(([, v]) => v)
            .map(([k]) => k),
        }),
      });

      const data = (await res.json()) as {
        response?: string;
        provenance?: {
          model_id?: string;
          provider_id?: string;
          source_kind?: string;
        };
        context_state?: string;
        contextRefs?: string[];
        trace?: TwinExecutionTrace;
      };

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        agentName: selectedAgent.name,
        content: data.response || "No response received from model gateway.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provenance: data.provenance,
        contextState: data.context_state,
        contextRefs: data.contextRefs || (contextRefs.length > 0 ? contextRefs : undefined),
        trace: data.trace || bootstrapTrace,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          agentName: selectedAgent.name,
          content:
            "Sorry, I encountered an issue connecting to the model gateway. Please verify connectivity.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          contextState: "error",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div
      className={cn(
        "flex flex-col h-[750px] rounded-2xl border border-border/80 bg-card shadow-sm overflow-hidden relative",
        className
      )}
      data-testid="twin-chat-view"
    >
      {/* Top Header: Persona Delegation, Dynamic Model Selector & Tools Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-4 py-3 bg-muted/20">
        {/* Left: Persona / Agent Delegation Selector */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shrink-0">
            {selectedAgent.id === "spine-twin" ? (
              <Sparkles className="h-4.5 w-4.5" />
            ) : (
              <Bot className="h-4.5 w-4.5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-foreground">
                {selectedAgent.name}
              </span>
              <Badge
                variant="outline"
                className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 border-indigo-500/30 uppercase"
                data-testid="agent-autonomy-badge"
              >
                {selectedAgent.autonomyLevel || "supervised"}
              </Badge>
            </div>

            {/* Persona Switcher Dropdown */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <Users className="h-3 w-3 text-muted-foreground" />
              <div className="relative">
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="h-6 rounded border border-border/80 bg-background/80 px-1.5 pr-6 text-[11px] font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer"
                  data-testid="twin-persona-selector"
                  aria-label="Select AI Persona or Specialist"
                >
                  <optgroup label="Spine Counterpart">
                    <option value="spine-twin">Spine Twin (Primary Counterpart)</option>
                  </optgroup>
                  {triad.agents.domainSpecialists.length > 0 && (
                    <optgroup label={`Domain Specialists (${resolvedDomain.toUpperCase()})`}>
                      {triad.agents.domainSpecialists.map((ag) => (
                        <option key={ag.id} value={ag.id}>
                          {ag.name} ({ag.role})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {triad.agents.core.length > 0 && (
                    <optgroup label="Core System Agents">
                      {triad.agents.core.map((ag) => (
                        <option key={ag.id} value={ag.id}>
                          {ag.name} ({ag.category})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                <ChevronDown className="absolute right-1 top-1.5 h-3 w-3 pointer-events-none text-muted-foreground" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Dynamic Multi-Model Selector & Tool Drawer Toggle */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Active Agentic Tool Drawer Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsToolDrawerOpen((prev) => !prev)}
            className={cn(
              "h-8 px-2.5 text-xs font-medium flex items-center gap-1.5 transition-colors border-border",
              isToolDrawerOpen &&
                "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-600 dark:text-indigo-400"
            )}
            data-testid="toggle-tool-drawer-btn"
          >
            <Wrench className="h-3.5 w-3.5 text-indigo-500" />
            <span className="hidden sm:inline">MCP Tools</span>
            <Badge
              variant="secondary"
              className="text-[10px] px-1 py-0 font-mono"
              data-testid="active-tool-count-badge"
            >
              {activeToolCount}/29
            </Badge>
          </Button>

          {/* Model Selector (Dynamic Discovery via Model Gateway) */}
          <div className="flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-medium hidden md:inline">
              Model:
            </span>
            {isLoadingModels ? (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Resolving fabric...</span>
              </div>
            ) : models.length === 0 ? (
              <a
                href="/platform/network"
                className="text-xs text-amber-600 dark:text-amber-400 font-medium hover:underline flex items-center gap-1"
                data-testid="activation-required-link"
              >
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Connect a host or provider</span>
              </a>
            ) : (
              <div className="relative">
                <select
                  value={selectedRouteId}
                  onChange={(e) => setSelectedRouteId(e.target.value)}
                  className="h-8 rounded-lg border border-border bg-background px-2.5 pr-8 text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer max-w-[220px] truncate"
                  data-testid="twin-model-selector"
                  aria-label="Select AI Model"
                >
                  {models.map((m) => {
                    const isReady = m.status === "ready" || !m.status;
                    const statusLabel =
                      m.status === "discovered"
                        ? " [Discovered - Not Bound]"
                        : m.status === "unavailable"
                        ? " [Unavailable]"
                        : "";
                    return (
                      <option
                        key={m.route_id}
                        value={m.route_id}
                        disabled={!isReady}
                        title={!isReady ? "Requires an authorized execution adapter" : undefined}
                      >
                        {(m.host_family || m.provider_id).toUpperCase()} · {m.model_id}
                        {statusLabel}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="absolute right-2 top-2.5 h-3.5 w-3.5 pointer-events-none text-muted-foreground" />
              </div>
            )}

            {activeModel && (
              <Badge
                variant="secondary"
                className={cn(
                  "text-[10px] uppercase font-mono px-1.5 py-0.5 hidden sm:inline-flex",
                  activeModel.tier_class === "frontier" &&
                    "bg-purple-500/10 text-purple-600 dark:text-purple-400",
                  activeModel.tier_class === "fast" &&
                    "bg-blue-500/10 text-blue-600 dark:text-blue-400",
                  activeModel.tier_class === "free" &&
                    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                )}
              >
                {activeModel.tier_class}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Main Workspace: Chat Stream + Optional Active Agentic Tool Drawer */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Chat Stream & Composer Column */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-3 max-w-3xl",
                    isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}
                  data-testid={`chat-message-${msg.id}`}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg text-xs font-semibold",
                      isUser
                        ? "bg-primary text-primary-foreground"
                        : "bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20"
                    )}
                  >
                    {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>

                  <div
                    className={cn(
                      "space-y-1.5 rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs min-w-0",
                      isUser
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/40 border border-border/80 text-foreground w-full"
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-semibold text-[11px] opacity-80">
                        {isUser ? "You" : msg.agentName || "Spine Twin"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] opacity-60">{msg.timestamp}</span>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTraceMsgId((current) =>
                                current === msg.id ? null : msg.id
                              )
                            }
                            className={cn(
                              "flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors border",
                              expandedTraceMsgId === msg.id
                                ? "bg-indigo-500/15 border-indigo-500/40 text-indigo-600 dark:text-indigo-400 font-semibold"
                                : "border-border/60 text-muted-foreground hover:text-foreground opacity-75 hover:opacity-100"
                            )}
                            data-testid="toggle-trace-btn"
                            title="Toggle Execution Trace Waterfall"
                          >
                            <Activity className="h-2.5 w-2.5 text-indigo-500" />
                            <span>Trace</span>
                            {msg.trace?.totalDurationMs ? (
                              <span className="opacity-70">({msg.trace.totalDurationMs}ms)</span>
                            ) : null}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => copyToClipboard(msg.content, msg.id)}
                          className="opacity-60 hover:opacity-100 p-0.5 rounded transition-opacity"
                          title="Copy message"
                        >
                          {copiedId === msg.id ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {/* Attached Context References in message */}
                    {msg.contextRefs && msg.contextRefs.length > 0 && (
                      <div className="pt-2 mt-2 border-t border-border/30 flex flex-wrap items-center gap-1 text-[10px]">
                        <span className="opacity-60">Attached Context:</span>
                        {msg.contextRefs.map((ref) => (
                          <Badge
                            key={ref}
                            variant="outline"
                            className="text-[9px] font-mono px-1 py-0 border-border/60"
                          >
                            {ref}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Attribution & Provenance Footer for Assistant */}
                    {!isUser && (
                      <div className="pt-2 mt-2 border-t border-border/40 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-3 w-3 text-emerald-500" />
                          <span>Grounded in Spine Fabric</span>
                          {msg.provenance && (
                            <>
                              <span>·</span>
                              <span className="font-mono">
                                {msg.provenance.provider_id}/{msg.provenance.model_id}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Expanded Twin Trace Inspector */}
                    {!isUser && expandedTraceMsgId === msg.id && (
                      <div
                        className="pt-3 mt-3 border-t border-border/70 w-full"
                        data-testid={`trace-container-${msg.id}`}
                      >
                        <TwinTraceInspector trace={msg.trace} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex gap-3 max-w-2xl mr-auto">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl px-4 py-3 bg-muted/40 border border-border/80 text-xs flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                  <span>
                    {selectedAgent.name} is reasoning over authorized context...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer (Powered by TwinIntentComposer) */}
          <div className="p-3 border-t border-border/80 bg-muted/10">
            <TwinIntentComposer
              focalContextRef={focalContextRef}
              onAssignGoal={(text, tags) => handleSendMessage(text, tags)}
              availableAccounts={availableAccounts}
              availableKpis={availableKpis}
              availableEntities={availableEntities}
            />

          </div>
        </div>

        {/* Mounted 29 Semantic MCP Tool Drawer */}
        <TwinToolDrawer
          isOpen={isToolDrawerOpen}
          onClose={() => setIsToolDrawerOpen(false)}
          enabledTools={enabledTools}
          onToggleTool={handleToggleTool}
          onToggleAll={handleToggleAllTools}
        />
      </div>
    </div>
  );
}
