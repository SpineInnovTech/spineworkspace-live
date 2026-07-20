/**
 * ConnectorActivationPipeline — standalone connector activation flow.
 *
 * Runs independently from onboarding. Triggered from:
 *   - Marketplace Install button
 *   - Plugin install webhook redirect
 *   - Workspace settings "Add Connector"
 *
 * Pipeline stages:
 *   1. OAuth / API Key entry
 *   2. Permission validation
 *   3. Connection test
 *   4. Resource discovery
 *   5. Schema discovery
 *   6. Capability discovery
 *   7. MCP discovery
 *   8. Schema AI normalization
 *   9. Capability registration
 *  10. Spine registration
 *  11. Memory initialization
 *  12. Twin context update
 *  13. Workbench updated
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Loader2,
  AlertCircle,
  Shield,
  Database,
  Puzzle,
  Brain,
  Zap,
  RefreshCw,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { useAuth } from "@/components/core/auth/auth-provider";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ConnectorConfig {
  connectorId: string;
  connectorName: string;
  authType: "oauth" | "api_key";
  apiKey?: string;
}

export interface ActivationStage {
  id: string;
  label: string;
  description: string;
  status: "pending" | "running" | "success" | "error";
  error?: string;
  duration?: number;
}

export interface ConnectorActivationResult {
  success: boolean;
  connectorId: string;
  connectionId: string;
  capabilities: string[];
  mcpTools: string[];
  spineRegistered: boolean;
  memoryInitialized: boolean;
  twinUpdated: boolean;
}

export interface ConnectorActivationPipelineProps {
  connector: ConnectorConfig;
  onComplete: (result: ConnectorActivationResult) => void;
  onError: (error: string) => void;
  onCancel: () => void;
}

// ─── Pipeline Stages ─────────────────────────────────────────────────────────

const PIPELINE_STAGES: Omit<ActivationStage, "status">[] = [
  { id: "oauth", label: "Authentication", description: "Connecting to provider..." },
  { id: "permissions", label: "Permission Validation", description: "Validating access scopes..." },
  { id: "connection_test", label: "Connection Test", description: "Testing connectivity..." },
  {
    id: "resource_discovery",
    label: "Resource Discovery",
    description: "Discovering available resources...",
  },
  { id: "schema_discovery", label: "Schema Discovery", description: "Mapping data schema..." },
  {
    id: "capability_discovery",
    label: "Capability Discovery",
    description: "Identifying capabilities...",
  },
  { id: "mcp_discovery", label: "MCP Discovery", description: "Discovering MCP tools..." },
  { id: "schema_normalize", label: "Schema AI", description: "Normalizing schema with AI..." },
  {
    id: "capability_register",
    label: "Capability Registration",
    description: "Registering capabilities...",
  },
  { id: "spine_register", label: "Spine Registration", description: "Registering with Spine..." },
  { id: "memory_init", label: "Memory Initialization", description: "Initializing memory..." },
  { id: "twin_update", label: "Twin Context Update", description: "Updating Twin context..." },
  { id: "workbench_update", label: "Workbench Updated", description: "Finalizing..." },
];

// ─── Main Component ──────────────────────────────────────────────────────────

export function ConnectorActivationPipeline({
  connector,
  onComplete,
  onError,
  onCancel,
}: ConnectorActivationPipelineProps) {
  const { user } = useAuth();
  const [stages, setStages] = useState<ActivationStage[]>(
    PIPELINE_STAGES.map((s) => ({ ...s, status: "pending" }))
  );
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [showApiKeyForm, setShowApiKeyForm] = useState(connector.authType === "api_key");
  const abortRef = useRef<AbortController | null>(null);

  const updateStage = useCallback((index: number, updates: Partial<ActivationStage>) => {
    setStages((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      return next;
    });
  }, []);

  // ─── OAuth Flow ──────────────────────────────────────────────────────────

  const startOAuth = useCallback(async () => {
    try {
      const session = await apiFetch<{ url: string }>(
        `/api/v1/workspace/connectors/nango-session`,
        {
          method: "POST",
          body: JSON.stringify({ connector_id: connector.connectorId }),
        },
        "ConnectorActivation-OAuth"
      );

      if (session.url) {
        // Redirect to Nango OAuth
        window.location.href = session.url;
      }
    } catch (err: any) {
      onError(err?.message || "Failed to start OAuth flow");
    }
  }, [connector.connectorId, onError]);

  // ─── API Key Flow ────────────────────────────────────────────────────────

  const submitApiKey = useCallback(async () => {
    if (!apiKeyInput.trim()) {
      onError("API key is required");
      return;
    }
    // Store the API key and proceed with activation
    setShowApiKeyForm(false);
    runPipeline(apiKeyInput);
  }, [apiKeyInput, onError]);

  // ─── Pipeline Execution ──────────────────────────────────────────────────

  const runPipeline = useCallback(
    async (apiKey?: string) => {
      setIsRunning(true);
      abortRef.current = new AbortController();

      const startTime = Date.now();

      for (let i = 0; i < PIPELINE_STAGES.length; i++) {
        setCurrentStageIndex(i);
        updateStage(i, { status: "running" });
        const stageStart = Date.now();

        try {
          await executeStage(i, connector.connectorId, apiKey, abortRef.current.signal);
          updateStage(i, {
            status: "success",
            duration: Date.now() - stageStart,
          });
        } catch (err: any) {
          updateStage(i, {
            status: "error",
            error: err?.message || "Stage failed",
            duration: Date.now() - stageStart,
          });
          setIsRunning(false);
          onError(err?.message || `Pipeline failed at stage: ${PIPELINE_STAGES[i].label}`);
          return;
        }
      }

      // All stages complete
      setIsRunning(false);
      onComplete({
        success: true,
        connectorId: connector.connectorId,
        connectionId: `conn_${user?.id}_${connector.connectorId}`,
        capabilities: [],
        mcpTools: [],
        spineRegistered: true,
        memoryInitialized: true,
        twinUpdated: true,
      });
    },
    [connector, user, updateStage, onComplete, onError]
  );

  // ─── Stage Execution ─────────────────────────────────────────────────────

  async function executeStage(
    stageIndex: number,
    connectorId: string,
    apiKey?: string,
    signal?: AbortSignal
  ): Promise<void> {
    const stage = PIPELINE_STAGES[stageIndex];

    switch (stage.id) {
      case "oauth":
        if (connector.authType === "api_key" && apiKey) {
          // Store API key via gateway
          await apiFetch(
            "/api/v1/workspace/connectors/api-key",
            {
              method: "POST",
              body: JSON.stringify({ connector_id: connectorId, api_key: apiKey }),
              signal,
            },
            "ConnectorActivation-StoreKey"
          );
        }
        // If OAuth, the redirect already happened — this stage completes after callback
        break;

      case "permissions":
        // Validate that the granted permissions meet minimum requirements
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/validate-permissions`,
          { method: "POST", signal },
          "ConnectorActivation-ValidatePerms"
        );
        break;

      case "connection_test":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/test`,
          { method: "POST", signal },
          "ConnectorActivation-Test"
        );
        break;

      case "resource_discovery":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/discover/resources`,
          { method: "POST", signal },
          "ConnectorActivation-DiscoverResources"
        );
        break;

      case "schema_discovery":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/discover/schema`,
          { method: "POST", signal },
          "ConnectorActivation-DiscoverSchema"
        );
        break;

      case "capability_discovery":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/discover/capabilities`,
          { method: "POST", signal },
          "ConnectorActivation-DiscoverCapabilities"
        );
        break;

      case "mcp_discovery":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/discover/mcp`,
          { method: "POST", signal },
          "ConnectorActivation-DiscoverMCP"
        );
        break;

      case "schema_normalize":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/normalize`,
          { method: "POST", signal },
          "ConnectorActivation-Normalize"
        );
        break;

      case "capability_register":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/register/capabilities`,
          { method: "POST", signal },
          "ConnectorActivation-RegisterCaps"
        );
        break;

      case "spine_register":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/register/spine`,
          { method: "POST", signal },
          "ConnectorActivation-RegisterSpine"
        );
        break;

      case "memory_init":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/initialize/memory`,
          { method: "POST", signal },
          "ConnectorActivation-InitMemory"
        );
        break;

      case "twin_update":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/update/twin`,
          { method: "POST", signal },
          "ConnectorActivation-UpdateTwin"
        );
        break;

      case "workbench_update":
        await apiFetch(
          `/api/v1/workspace/connectors/${connectorId}/update/workbench`,
          { method: "POST", signal },
          "ConnectorActivation-UpdateWorkbench"
        );
        break;
    }
  }

  // ─── Cancel ──────────────────────────────────────────────────────────────

  const handleCancel = useCallback(() => {
    abortRef.current?.abort();
    setIsRunning(false);
    onCancel();
  }, [onCancel]);

  // ─── Render ──────────────────────────────────────────────────────────────

  const completedCount = stages.filter((s) => s.status === "success").length;
  const progress = (completedCount / stages.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col font-iw-sans">
      {/* Header */}
      <header className="px-8 py-6 w-full max-w-[900px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-foreground">
              Connecting {connector.connectorName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isRunning
                ? `Stage ${currentStageIndex + 1} of ${stages.length}`
                : showApiKeyForm
                  ? "Enter your API key to continue"
                  : "Ready to activate"}
            </p>
          </div>
        </div>
        <div className="text-sm text-muted-foreground font-mono">{Math.round(progress)}%</div>
      </header>

      {/* Progress bar */}
      <div className="w-full max-w-[900px] mx-auto px-8 mb-8">
        <div className="h-1.5 bg-border rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 w-full max-w-[900px] mx-auto px-8 pb-20">
        <div className="bg-card border border-border rounded-[24px] shadow-[0_16px_48px_-30px_rgba(12,12,12,0.08)] p-8 md:p-12 min-h-[500px]">
          <AnimatePresence mode="wait">
            {showApiKeyForm ? (
              <motion.div
                key="apikey"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <Shield className="w-12 h-12 text-primary mx-auto" />
                  <h2 className="text-2xl font-semibold text-foreground">Enter API Key</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    {connector.connectorName} uses an API key for authentication. Enter your key to
                    continue.
                  </p>
                </div>
                <div className="max-w-md mx-auto space-y-4">
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="Enter your API key"
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    onKeyDown={(e) => e.key === "Enter" && submitApiKey()}
                  />
                  <button
                    onClick={submitApiKey}
                    disabled={!apiKeyInput.trim()}
                    className="w-full h-[44px] rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="pipeline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                {stages.map((stage, index) => (
                  <div
                    key={stage.id}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
                      index === currentStageIndex && isRunning
                        ? "bg-primary/5 border border-primary/20"
                        : stage.status === "success"
                          ? "bg-muted/30"
                          : stage.status === "error"
                            ? "bg-destructive/5 border border-destructive/20"
                            : "bg-muted/10"
                    }`}
                  >
                    {/* Status icon */}
                    <div className="w-8 h-8 flex items-center justify-center shrink-0">
                      {stage.status === "success" ? (
                        <Check className="w-5 h-5 text-green-600" />
                      ) : stage.status === "error" ? (
                        <AlertCircle className="w-5 h-5 text-destructive" />
                      ) : stage.status === "running" ? (
                        <Loader2 className="w-5 h-5 text-primary animate-spin" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-border" />
                      )}
                    </div>

                    {/* Label + description */}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground">{stage.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {stage.status === "error"
                          ? stage.error
                          : stage.status === "success"
                            ? `Completed${stage.duration ? ` in ${stage.duration}ms` : ""}`
                            : stage.description}
                      </div>
                    </div>

                    {/* Duration */}
                    {stage.duration && stage.status === "success" && (
                      <div className="text-xs text-muted-foreground font-mono shrink-0">
                        {stage.duration}ms
                      </div>
                    )}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Start button (before pipeline runs) */}
          {!isRunning &&
            !showApiKeyForm &&
            currentStageIndex === 0 &&
            stages[0].status === "pending" && (
              <div className="mt-8 text-center">
                {connector.authType === "oauth" ? (
                  <button
                    onClick={startOAuth}
                    className="h-[44px] px-8 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all inline-flex items-center gap-2"
                  >
                    Connect with OAuth
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => setShowApiKeyForm(true)}
                    className="h-[44px] px-8 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all inline-flex items-center gap-2"
                  >
                    Enter API Key
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
        </div>
      </main>
    </div>
  );
}

export default ConnectorActivationPipeline;
