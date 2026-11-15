/**
 * Capability-Based Router — task → capabilities → model.
 * Routes by WHAT IS NEEDED, not by model name.
 */

import { type CatalogModel, DynamicCatalog } from "./catalog.js";

export const AGENT_MODES: Record<
  string,
  {
    category: string;
    channel: "human" | "agent";
    capabilities: string[];
    risk: string;
    description: string;
  }
> = {
  chat: {
    category: "conversation",
    channel: "human",
    capabilities: ["conversation", "general_reasoning"],
    risk: "low",
    description: "Interactive pair programmer",
  },
  triage: {
    category: "classification",
    channel: "agent",
    capabilities: ["fast_reasoning", "structured_output"],
    risk: "medium",
    description: "Rapid assessment & classification",
  },
  orchestrate: {
    category: "workflow_execution",
    channel: "agent",
    capabilities: ["tool_calling", "structured_output", "reasoning"],
    risk: "medium",
    description: "Task-first capability orchestrator",
  },
  task_performance: {
    category: "code_generation",
    channel: "agent",
    capabilities: ["code", "tool_calling", "structured_output"],
    risk: "medium",
    description: "Deep code implementation & tool execution",
  },
  domain_skill: {
    category: "code_review",
    channel: "agent",
    capabilities: ["structured_output", "reasoning"],
    risk: "medium",
    description: "Domain-specific specialist",
  },
};

export interface RouteRequest {
  mode?: string;
  category?: string;
  capabilities?: string[];
  tools?: string[];
  risk?: string;
  channel?: "human" | "agent";
  preferProviders?: string[];
  allowProviders?: string[];
  preferFree?: boolean;
}

export type RouteProfile =
  | "fast-interactive"
  | "reasoning-standard"
  | "reasoning-deep"
  | "engineering-standard"
  | "mcp-tool-use"
  | "sentinel-economy"
  | "research-cited";

export interface RouteResult {
  /** INV-08: Stable route profile, not a concrete model id */
  routeProfile: RouteProfile;
  /** INV-04: The actual provider that will serve this request */
  resolvedProvider: string;
  /** INV-04: The actual model that will serve this request */
  resolvedModel: string;
  /** @deprecated Use routeProfile for external contracts */
  modelId: string;
  channel: "human" | "agent";
  risk: string;
  required: string[];
  candidates: Array<{ id: string; provider: string; score: number }>;
  metadata: {
    mode: string;
    catalogSize: number;
    eligibleCount: number;
    routeProfile: RouteProfile;
  };
}

const PROVIDER_COST: Record<string, "free" | "paid" | "freemium"> = {
  workers_ai: "free",
  omniroute: "freemium",
  opencode_zen: "paid",
  opencode_go: "freemium",
  openrouter: "freemium",
  zai: "freemium",
  qwen: "freemium",
  glmt: "freemium",
};

/**
 * INV-08: Map a model's capabilities to a stable route profile.
 * The profile is the external contract; the model id is internal telemetry.
 */
function inferRouteProfile(model: { id: string; capabilities: Set<string> }): RouteProfile {
  const id = model.id.toLowerCase();
  const caps = model.capabilities;

  // Deep reasoning models
  if (
    caps.has("reasoning") &&
    (id.includes("opus") || id.includes("r1") || id.includes("deep") || id.includes("thinking"))
  ) {
    return "reasoning-deep";
  }

  // Code/engineering models
  if (caps.has("code") || id.includes("code") || id.includes("coder") || id.includes("codestral")) {
    return "engineering-standard";
  }

  // MCP tool-use models
  if (caps.has("tool_calling") && caps.has("structured_output")) {
    return "mcp-tool-use";
  }

  // Fast/lightweight models
  if (
    caps.has("fast_reasoning") ||
    id.includes("flash") ||
    id.includes("lite") ||
    id.includes("mini") ||
    id.includes("nano")
  ) {
    return "fast-interactive";
  }

  // Sentinel/economy (background monitoring)
  if (id.includes("free") || id.includes("economy")) {
    return "sentinel-economy";
  }

  // Standard reasoning (default)
  return "reasoning-standard";
}

export class CapabilityRouter {
  private catalog: DynamicCatalog;

  constructor(catalog?: DynamicCatalog) {
    this.catalog = catalog || new DynamicCatalog();
  }

  async route(request: RouteRequest): Promise<RouteResult> {
    const req = this.resolveRequirements(request);

    let candidates: Array<{ model: CatalogModel; score: number }> = [];
    let catalogSize = 0;
    try {
      const catalog = await this.catalog.getCatalog();
      catalogSize = catalog.modelCount;
      candidates = this.score(catalog.models, req, request);
    } catch (err) {
      // INV-06: Catalog error must surface, not be swallowed into silent fallback
      console.error("[CapabilityRouter] Catalog unavailable:", err);
      throw new Error(`Catalog unavailable: ${err instanceof Error ? err.message : String(err)}`);
    }

    if (candidates.length === 0) {
      // INV-02: Unmet capability floor must fail closed, not silently substitute
      throw new Error(
        `NO_ELIGIBLE_MODEL: No model satisfies the required capability floor. ` +
          `Required: [${req.required.join(", ")}]. Channel: ${req.channel}. Risk: ${req.risk}.`
      );
    }

    const selected = candidates[0];
    const routeProfile = inferRouteProfile(selected.model);

    return {
      // INV-08: Emit route profile as the primary contract
      routeProfile,
      // INV-04: Disclose actual provider and model to caller
      resolvedProvider: selected.model.provider,
      resolvedModel: selected.model.id,
      // Legacy field for backward compat
      modelId: selected.model.id,
      channel: req.channel,
      risk: req.risk,
      required: req.required,
      candidates: candidates.slice(0, 10).map((c) => ({
        id: c.model.id,
        provider: c.model.provider,
        score: c.score,
      })),
      metadata: {
        mode: req.mode,
        catalogSize,
        eligibleCount: candidates.length,
        routeProfile,
      },
    };
  }

  private resolveRequirements(request: RouteRequest) {
    const required = new Set<string>(request.capabilities || []);
    const preferred = new Set<string>();
    let risk = request.risk || "medium";
    let mode = request.mode || "chat";
    let channel = request.channel || "agent";

    if (request.mode && AGENT_MODES[request.mode]) {
      const m = AGENT_MODES[request.mode];
      m.capabilities.forEach((c) => required.add(c));
      channel = request.channel || m.channel;
      risk = request.risk || m.risk;
    }

    if (request.tools && request.tools.length > 0) required.add("tool_calling");
    if (channel === "agent") required.add("structured_output");
    if (risk === "high" || risk === "critical") required.add("reasoning");

    return {
      required: Array.from(required).filter(Boolean),
      preferred: Array.from(preferred),
      channel,
      risk,
      mode,
    };
  }

  private score(
    models: Map<string, CatalogModel>,
    req: { required: string[]; preferred: string[]; channel: string },
    request: RouteRequest
  ) {
    const candidates: Array<{ model: CatalogModel; score: number }> = [];
    for (const model of models.values()) {
      if (request.allowProviders?.length && !request.allowProviders.includes(model.provider))
        continue;
      // INV-03: Unknown capabilities never satisfy a requirement.
      // Models with no capability metadata are excluded, not admitted.
      const missing = req.required.filter((c) => !model.capabilities.has(c));
      if (missing.length > 0) continue;
      let score = 0;
      score += req.required.filter((c) => model.capabilities.has(c)).length * 20;
      score += req.preferred.filter((c) => model.capabilities.has(c)).length * 8;
      if (request.preferProviders?.includes(model.provider)) score += 15;
      const cost = PROVIDER_COST[model.provider];
      if (cost === "free" && request.preferFree !== false) score += 25;
      if (model.capabilities.has("tool_calling")) score += 5;
      if (req.channel === "human" && model.capabilities.has("conversation")) score += 5;
      if (req.channel === "agent" && model.capabilities.has("structured_output")) score += 5;
      candidates.push({ model, score });
    }
    return candidates.sort((a, b) => b.score - a.score);
  }
}
