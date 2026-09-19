/**
 * Tool Surface Scoping — INV-05
 *
 * The tool surface presented for a task is scoped to that task's declared
 * capabilities and stays within a declared byte budget.
 *
 * "Thirteen MCP servers are wired straight to the host. 129 tool schemas
 * ride on every request — 35.4% of the payload before any context."
 *
 * This module filters tools based on:
 * 1. Task capabilities (only tools that support the required capabilities)
 * 2. Byte budget (max 32KB by default)
 * 3. Tool relevance scoring (most relevant tools first)
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface ToolSchema {
  /** Tool name (e.g. "get_account_context", "send_email") */
  name: string;
  /** Tool description */
  description?: string;
  /** Tool input schema */
  inputSchema?: Record<string, unknown>;
  /** MCP server that provides this tool */
  serverId: string;
  /** Capabilities this tool supports */
  capabilities: string[];
  /** Data classification this tool operates on */
  dataClassification?: "public" | "internal" | "confidential" | "restricted";
  /** Whether this tool requires approval */
  approvalRequired?: boolean;
  /** Estimated byte size of this tool's schema */
  estimatedBytes?: number;
}

export interface ToolSurfaceScope {
  /** Required capabilities for this task */
  requiredCapabilities: string[];
  /** Preferred capabilities (nice to have) */
  preferredCapabilities?: string[];
  /** Maximum byte budget for tool schemas */
  maxBytes?: number;
  /** Maximum number of tools */
  maxTools?: number;
  /** Data classification of the task context */
  dataClassification?: "public" | "internal" | "confidential" | "restricted";
  /** Whether to include approval-required tools */
  includeApprovalRequired?: boolean;
  /** Tool name allowlist (if provided, only these tools are considered) */
  allowlist?: string[];
  /** Tool name denylist */
  denylist?: string[];
}

export interface ScopedToolSurface {
  /** Tools that fit within the scope and budget */
  tools: ToolSchema[];
  /** Total byte size of the scoped tools */
  totalBytes: number;
  /** Number of tools that were filtered out */
  filteredCount: number;
  /** Number of tools that exceeded the budget */
  budgetExcludedCount: number;
  /** Whether the surface is within budget */
  withinBudget: boolean;
  /** The scope that was applied */
  scope: ToolSurfaceScope;
}

// ─── Constants ──────────────────────────────────────────────────────────────

/** Default byte budget for tool surfaces (32KB) */
export const DEFAULT_TOOL_BUDGET_BYTES = 32_768;

/** Default maximum number of tools per request */
export const DEFAULT_MAX_TOOLS = 50;

// ─── Tool Surface Scoping ───────────────────────────────────────────────────

/**
 * Scope a tool surface to a task's declared capabilities and byte budget.
 *
 * Tools are scored by relevance to the required capabilities, then included
 * in order of relevance until the byte budget is exhausted.
 */
export function scopeToolSurface(
  allTools: ToolSchema[],
  scope: ToolSurfaceScope
): ScopedToolSurface {
  const maxBytes = scope.maxBytes ?? DEFAULT_TOOL_BUDGET_BYTES;
  const maxTools = scope.maxTools ?? DEFAULT_MAX_TOOLS;
  const required = new Set(scope.requiredCapabilities);
  const preferred = new Set(scope.preferredCapabilities ?? []);

  // Step 1: Filter by allowlist/denylist
  let candidates = allTools;
  if (scope.allowlist?.length) {
    const allowed = new Set(scope.allowlist);
    candidates = candidates.filter((t) => allowed.has(t.name));
  }
  if (scope.denylist?.length) {
    const denied = new Set(scope.denylist);
    candidates = candidates.filter((t) => !denied.has(t.name));
  }

  // Step 2: Filter by data classification
  if (scope.dataClassification) {
    const classificationLevel = { public: 0, internal: 1, confidential: 2, restricted: 3 };
    const taskLevel = classificationLevel[scope.dataClassification];
    candidates = candidates.filter((t) => {
      if (!t.dataClassification) return true; // Allow tools without classification
      return classificationLevel[t.dataClassification] <= taskLevel;
    });
  }

  // Step 3: Filter by approval requirement
  if (!scope.includeApprovalRequired) {
    candidates = candidates.filter((t) => !t.approvalRequired);
  }

  const filteredCount = allTools.length - candidates.length;

  // Step 4: Score by relevance to required capabilities
  const scored = candidates.map((tool) => {
    let score = 0;

    // Tools that support required capabilities get highest score
    for (const cap of tool.capabilities) {
      if (required.has(cap)) score += 100;
      if (preferred.has(cap)) score += 10;
    }

    // Tools with fewer capabilities are more focused (bonus)
    score += Math.max(0, 20 - tool.capabilities.length);

    return { tool, score };
  });

  // Step 5: Sort by score (highest first)
  scored.sort((a, b) => b.score - a.score);

  // Step 6: Include tools until budget is exhausted
  const selected: ToolSchema[] = [];
  let totalBytes = 0;
  let budgetExcludedCount = 0;

  for (const { tool } of scored) {
    if (selected.length >= maxTools) {
      budgetExcludedCount++;
      continue;
    }

    const toolBytes = tool.estimatedBytes ?? estimateToolBytes(tool);
    if (totalBytes + toolBytes > maxBytes) {
      budgetExcludedCount++;
      continue;
    }

    selected.push(tool);
    totalBytes += toolBytes;
  }

  return {
    tools: selected,
    totalBytes,
    filteredCount,
    budgetExcludedCount,
    withinBudget: totalBytes <= maxBytes,
    scope,
  };
}

/**
 * Estimate the byte size of a tool schema.
 */
function estimateToolBytes(tool: ToolSchema): number {
  return JSON.stringify({
    name: tool.name,
    description: tool.description ?? "",
    inputSchema: tool.inputSchema ?? {},
  }).length;
}

/**
 * Create a tool surface scope from a route request.
 */
export function createScopeFromRequest(request: {
  capabilities?: string[];
  tools?: string[];
  risk?: string;
  channel?: "human" | "agent";
}): ToolSurfaceScope {
  const requiredCapabilities = new Set<string>(request.capabilities ?? []);

  // Add implied capabilities
  if (request.tools?.length) requiredCapabilities.add("tool_calling");
  if (request.channel === "agent") requiredCapabilities.add("structured_output");
  if (request.risk === "high" || request.risk === "critical") requiredCapabilities.add("reasoning");

  return {
    requiredCapabilities: Array.from(requiredCapabilities).filter(Boolean),
    preferredCapabilities: ["conversation"],
    maxBytes: DEFAULT_TOOL_BUDGET_BYTES,
    maxTools: DEFAULT_MAX_TOOLS,
    includeApprovalRequired: false,
  };
}
