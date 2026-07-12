/**
 * WiringResolver
 *
 * Maps OnboardingResult (intent) → TenantRuntimeConfig (compiled config).
 * This is the mechanical layer between Configuration Manager and everything downstream.
 *
 * Rule: No downstream surface decides infra. The resolver decides.
 */

import type {
  TenantRuntimeConfig,
  ResolvedRuntime,
  ConnectorBinding,
  ActivationPlanEntry,
  ProfileConfig,
  OperatingMode,
  ContinuityScope,
} from "./tenant-runtime-config";
import type { OnboardingResult } from "@/components/customer-zero/OnboardingFlow";

// ─── Connector registry ───────────────────────────────────────────────────────

const CONNECTOR_BINDINGS: Record<string, ConnectorBinding & { name: string; connectorClass: ActivationPlanEntry["connectorClass"] }> = {
  chatgpt: {
    name: "ChatGPT",
    connectorClass: "ai_surface",
    adapter: "native",
    authStrategy: "oauth",
    requiredFor: ["ai_continuity", "knowledge"],
  },
  claude: {
    name: "Claude",
    connectorClass: "ai_surface",
    adapter: "mcp",
    authStrategy: "oauth",
    requiredFor: ["ai_continuity", "knowledge"],
  },
  perplexity: {
    name: "Perplexity",
    connectorClass: "ai_surface",
    adapter: "native",
    authStrategy: "token",
    requiredFor: ["ai_continuity", "knowledge"],
  },
  gemini: {
    name: "Google Gemini",
    connectorClass: "ai_surface",
    adapter: "native",
    authStrategy: "oauth",
    requiredFor: ["ai_continuity"],
  },
  copilot: {
    name: "Microsoft Copilot",
    connectorClass: "ai_surface",
    adapter: "native",
    authStrategy: "oauth",
    requiredFor: ["ai_continuity"],
  },
  github: {
    name: "GitHub",
    connectorClass: "engineering",
    adapter: "nango",
    authStrategy: "oauth",
    requiredFor: ["engineering", "product"],
  },
  slack: {
    name: "Slack",
    connectorClass: "communication",
    adapter: "nango",
    authStrategy: "oauth",
    requiredFor: ["operations", "company"],
  },
  hubspot: {
    name: "HubSpot",
    connectorClass: "crm",
    adapter: "nango",
    authStrategy: "oauth",
    requiredFor: ["sales", "gtm", "accounts"],
  },
  salesforce: {
    name: "Salesforce",
    connectorClass: "crm",
    adapter: "nango",
    authStrategy: "oauth",
    requiredFor: ["sales", "accounts"],
  },
  linear: {
    name: "Linear",
    connectorClass: "engineering",
    adapter: "nango",
    authStrategy: "oauth",
    requiredFor: ["product", "engineering"],
  },
  notion: {
    name: "Notion",
    connectorClass: "knowledge",
    adapter: "nango",
    authStrategy: "oauth",
    requiredFor: ["knowledge", "product"],
  },
  google_workspace: {
    name: "Google Workspace",
    connectorClass: "runtime",
    adapter: "nango",
    authStrategy: "oauth",
    requiredFor: ["company", "operations", "knowledge"],
  },
};

// ─── Domain → connector map ───────────────────────────────────────────────────

const DOMAIN_CONNECTORS: Record<string, string[]> = {
  Company: ["slack", "google_workspace"],
  Product: ["linear", "notion", "github"],
  Engineering: ["github", "linear"],
  GTM: ["hubspot", "slack"],
  Sales: ["hubspot", "salesforce"],
  Accounts: ["hubspot", "salesforce"],
  Operations: ["slack", "google_workspace"],
  Knowledge: ["notion", "google_workspace"],
  Finance: ["google_workspace"],
  People: ["google_workspace", "slack"],
};

// ─── Intent → infra selection ─────────────────────────────────────────────────

function selectWorkspaceProjection(intent: string): TenantRuntimeConfig["workspace"]["projection"] {
  switch (intent) {
    case "operator_continuity": return "customer-zero";
    case "project_focus": return "ops-intelligence";
    case "team_continuity": return "cs-continuity";
    default: return "customer-zero";
  }
}

function resolveProfile(result: OnboardingResult): ProfileConfig {
  const roleToMode: Record<string, OperatingMode> = {
    founder_operator:        "founder_operator",
    department_lead:         "department_lead",
    individual_contributor:  "individual_contributor",
  };
  const intentToScope: Record<string, ContinuityScope> = {
    operator_continuity: "organization",
    project_focus:       "project",
    team_continuity:     "department",
  };

  return {
    id: result.continuityIntent === "operator_continuity" ? "customer-zero" : result.continuityIntent.replace(/_/g, "-"),
    operatingMode: roleToMode[result.operatingRole] ?? "founder_operator",
    continuityScope: intentToScope[result.continuityIntent] ?? "organization",
  };
}

// ─── Compile activation plan ──────────────────────────────────────────────────

function buildActivationPlan(result: OnboardingResult): ActivationPlanEntry[] {
  const seen = new Set<string>();
  const plan: ActivationPlanEntry[] = [];

  // AI surfaces first — canonical Customer Zero order
  for (const surfaceId of result.aiSurfaces) {
    if (seen.has(surfaceId)) continue;
    const binding = CONNECTOR_BINDINGS[surfaceId];
    if (!binding) continue;
    seen.add(surfaceId);
    plan.push({
      connectorId: surfaceId,
      name: binding.name,
      connectorClass: binding.connectorClass,
      requiredFor: binding.requiredFor,
      wiring: { adapter: binding.adapter, authStrategy: binding.authStrategy, requiredFor: binding.requiredFor },
      state: "ready_to_connect",
    });
  }

  // Business system connectors derived from selected domains
  for (const domain of result.workDomains) {
    const connectors = DOMAIN_CONNECTORS[domain] ?? [];
    for (const connectorId of connectors) {
      if (seen.has(connectorId)) continue;
      const binding = CONNECTOR_BINDINGS[connectorId];
      if (!binding) continue;
      seen.add(connectorId);
      plan.push({
        connectorId,
        name: binding.name,
        connectorClass: binding.connectorClass,
        requiredFor: binding.requiredFor,
        wiring: { adapter: binding.adapter, authStrategy: binding.authStrategy, requiredFor: binding.requiredFor },
        state: "ready_to_connect",
      });
    }
  }

  return plan;
}

// ─── Main compiler ────────────────────────────────────────────────────────────

export function compileConfig(result: OnboardingResult, tenantId: string): TenantRuntimeConfig {
  const activationPlan = buildActivationPlan(result);
  const profile = resolveProfile(result);

  // Build providers map for connectivity config
  const providers: TenantRuntimeConfig["connectivity"]["providers"] = {};
  for (const entry of activationPlan) {
    providers[entry.connectorId] = entry.wiring;
  }

  return {
    tenantId,
    compiledAt: new Date().toISOString(),
    version: "1.0",

    profile,

    identity: {
      provider: "descope",
      sessionStrategy: "jwt",
    },

    connectivity: {
      manager: "integration-manager",
      providers,
    },

    spine: {
      canonicalStore: "d1",
      stateCoordination: "durable_objects",
    },

    memory: {
      objectStore: "r2",
      vectorStore: "vectorize",
      cache: "kv",
    },

    intelligence: {
      router: "iw-cognition",
      providers: ["openai", "anthropic", "google"],
      defaultModel: "gpt-4o",
    },

    governance: {
      profile: "human-in-loop",
      requireApprovalFor: ["writes", "external-calls", "ai-actions"],
    },

    execution: {
      runtime: "cloudflare-workers",
      queue: "cloudflare-queues",
    },

    workspace: {
      projection: selectWorkspaceProjection(result.continuityIntent),
      domains: result.workDomains,
    },

    activationPlan,
  };
}

// ─── Runtime resolver ────────────────────────────────────────────────────────

export function resolveRuntime(config: TenantRuntimeConfig): ResolvedRuntime {
  return {
    identity: { provider: config.identity.provider },

    connectivity: {
      connect: async (connectorId: string) => {
        const binding = config.connectivity.providers[connectorId];
        if (!binding) throw new Error(`No binding registered for connector: ${connectorId}`);
        // In production: dispatch to Integration Manager with resolved adapter
        console.log(`[runtime] connect(${connectorId}) via ${binding.adapter} / ${binding.authStrategy}`);
      },
      getBinding: (connectorId: string) => config.connectivity.providers[connectorId],
      activationPlan: config.activationPlan,
    },

    spine: {
      store: config.spine.canonicalStore,
      coordination: config.spine.stateCoordination,
    },

    memory: {
      object: config.memory.objectStore,
      vector: config.memory.vectorStore,
      cache: config.memory.cache,
    },

    intelligence: {
      router: config.intelligence.router,
      defaultModel: config.intelligence.defaultModel,
    },

    governance: {
      profile: config.governance.profile,
    },

    execution: {
      runtime: config.execution.runtime,
      queue: config.execution.queue,
    },
  };
}
