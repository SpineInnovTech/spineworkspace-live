export type ModelCapability =
  | "reasoning"
  | "fast"
  | "long-context"
  | "structured-output"
  | "tool-use"
  | "multimodal";
export type RoutingProfile = "fast" | "balanced" | "reasoning" | "tool-execution" | "long-context";

export type CatalogModel = {
  id: string;
  name: string;
  provider: string;
  family: string;
  capabilities: ModelCapability[];
  contextWindow: string;
  latency: "low" | "medium" | "high";
  cost: "$" | "$$" | "$$$";
  status: "configured" | "recommended" | "planned";
  bestFor: string[];
  governanceNote: string;
};

export const modelCatalog: CatalogModel[] = [
  {
    id: "openai/gpt-4o-mini",
    name: "GPT-4o mini",
    provider: "OpenAI",
    family: "Omni",
    capabilities: ["fast", "structured-output", "tool-use", "multimodal"],
    contextWindow: "128k",
    latency: "low",
    cost: "$",
    status: "configured",
    bestFor: ["triage", "summaries", "classification"],
    governanceNote: "Best for high-volume, low-risk work.",
  },
  {
    id: "openai/gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    family: "Omni",
    capabilities: ["reasoning", "structured-output", "tool-use", "multimodal"],
    contextWindow: "128k",
    latency: "medium",
    cost: "$$",
    status: "configured",
    bestFor: ["analysis", "planning", "customer context"],
    governanceNote: "Balanced default for governed business workflows.",
  },
  {
    id: "anthropic/claude-3-5-sonnet",
    name: "Claude 3.5 Sonnet",
    provider: "Anthropic",
    family: "Claude",
    capabilities: ["reasoning", "long-context", "structured-output", "tool-use"],
    contextWindow: "200k",
    latency: "medium",
    cost: "$$",
    status: "recommended",
    bestFor: ["research", "drafting", "complex reasoning"],
    governanceNote: "Recommended when context and nuance matter.",
  },
  {
    id: "anthropic/claude-3-5-haiku",
    name: "Claude 3.5 Haiku",
    provider: "Anthropic",
    family: "Claude",
    capabilities: ["fast", "structured-output", "tool-use"],
    contextWindow: "200k",
    latency: "low",
    cost: "$",
    status: "recommended",
    bestFor: ["assistants", "routing", "enrichment"],
    governanceNote: "Efficient for repeatable operational steps.",
  },
  {
    id: "google/gemini-1.5-pro",
    name: "Gemini 1.5 Pro",
    provider: "Google",
    family: "Gemini",
    capabilities: ["reasoning", "long-context", "multimodal", "structured-output"],
    contextWindow: "1M",
    latency: "high",
    cost: "$$",
    status: "recommended",
    bestFor: ["large workspaces", "documents", "cross-system research"],
    governanceNote: "Use for large evidence sets; keep actions approval-gated.",
  },
];

export const routingProfiles: Record<
  RoutingProfile,
  { label: string; description: string; preferredCapabilities: ModelCapability[] }
> = {
  fast: {
    label: "Fast response",
    description: "Low latency for triage and repetitive work.",
    preferredCapabilities: ["fast"],
  },
  balanced: {
    label: "Balanced default",
    description: "Reliable quality and cost for everyday work.",
    preferredCapabilities: ["reasoning", "structured-output"],
  },
  reasoning: {
    label: "Deep reasoning",
    description: "More deliberate analysis for decisions and plans.",
    preferredCapabilities: ["reasoning", "long-context"],
  },
  "tool-execution": {
    label: "Tool execution",
    description: "Structured outputs and capability handoffs.",
    preferredCapabilities: ["tool-use", "structured-output"],
  },
  "long-context": {
    label: "Long context",
    description: "Work across large documents and histories.",
    preferredCapabilities: ["long-context", "structured-output"],
  },
};

export function resolveModel(profile: RoutingProfile, domain?: string) {
  const preferred = routingProfiles[profile].preferredCapabilities;
  const ranked = modelCatalog
    .filter((model) => model.status !== "planned")
    .map((model) => ({
      model,
      score:
        preferred.reduce(
          (score, capability) => score + (model.capabilities.includes(capability) ? 2 : 0),
          0
        ) + (domain === "operations" && model.capabilities.includes("tool-use") ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score);
  return ranked[0]?.model ?? modelCatalog[0];
}

export function filterModels(models: CatalogModel[], query: string, capability?: ModelCapability) {
  const normalized = query.trim().toLowerCase();
  return models.filter(
    (model) =>
      (!normalized ||
        `${model.name} ${model.provider} ${model.bestFor.join(" ")}`
          .toLowerCase()
          .includes(normalized)) &&
      (!capability || model.capabilities.includes(capability))
  );
}

export const modelCapabilities: ModelCapability[] = [
  "reasoning",
  "fast",
  "long-context",
  "structured-output",
  "tool-use",
  "multimodal",
];
export const modelRoutingProfiles = Object.keys(routingProfiles) as RoutingProfile[];

export const models = {
  small: { fast: modelCatalog[0] },
  medium: { balanced: modelCatalog[1], tool_use: modelCatalog[1], reasoning: modelCatalog[1] },
  large: { reasoning: modelCatalog[2] },
};
export const selectCatalogModel = (task: string) =>
  task.toLowerCase().includes("summary")
    ? models.small.fast
    : task.toLowerCase().includes("tool")
      ? models.medium.tool_use
      : models.medium.balanced;
export const selectModel = selectCatalogModel;
