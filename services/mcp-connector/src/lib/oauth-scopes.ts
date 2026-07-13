/**
 * OAuth 2.0 Scope Enforcement for MCP tools.
 *
 * Maps MCP tool namespaces to required OAuth scopes.
 * If a token has limited scopes, it cannot invoke tools outside those scopes.
 */

/**
 * Mapping of tool name prefixes to required scopes.
 * A tool requires ANY ONE of its mapped scopes to execute.
 */
const TOOL_SCOPE_MAP: Record<string, string[]> = {
  // Knowledge Bank tools — require mcp:tools or tenant:read/write
  "kb.write_session_summary": ["mcp:tools", "tenant:write", "memory:write"],
  "kb.write_article": ["mcp:tools", "tenant:write", "memory:write"],
  "kb.get_artifact": ["mcp:tools", "mcp:resources", "tenant:read"],
  "kb.list_recent": ["mcp:tools", "mcp:resources", "tenant:read"],
  "kb.search": ["mcp:tools", "mcp:resources", "tenant:read"],
  "kb.topic_upsert": ["mcp:tools", "tenant:write"],
  "kb.topic_list": ["mcp:tools", "mcp:resources", "tenant:read"],

  // Memory tools
  "memory.write_conversational": ["mcp:tools", "memory:write"],
  "memory.read_conversational": ["mcp:tools", "mcp:resources", "memory:read"],
  "memory.search_org": ["mcp:tools", "mcp:resources", "memory:read"],
  "memory.propose": ["mcp:tools", "memory:write"],

  // Spine tools — read-only via mcp:resources or tenant:read
  "spine.entity.get": ["mcp:tools", "mcp:resources", "tenant:read"],
  "spine.entity.list": ["mcp:tools", "mcp:resources", "tenant:read"],
  "spine.entity.search": ["mcp:tools", "mcp:resources", "tenant:read"],

  // Signal + governance
  "signal.list": ["mcp:tools", "mcp:resources", "tenant:read"],
  "proposal.list": ["mcp:tools", "mcp:resources", "tenant:read"],
  "proposal.approve": ["mcp:tools", "tenant:write"],
  "proposal.reject": ["mcp:tools", "tenant:write"],

  // Semantic search
  "search.semantic": ["mcp:tools", "mcp:resources", "tenant:read", "memory:read"],
};

/**
 * IW-Continuity-Bridge deliberately does not treat `mcp:tools` as a blanket
 * grant for state promotion, cross-boundary sharing, or approval. Those
 * capabilities must be explicitly consented to and remain subject to runtime
 * authority checks.
 */
const CONTINUITY_BRIDGE_SCOPE_MAP: Record<string, string[]> = {
  get_my_continuity: ["continuity:read", "mcp:resources", "tenant:read"],
  get_active_context: ["continuity:read", "mcp:resources", "tenant:read"],
  get_my_focus: ["continuity:read", "mcp:resources", "tenant:read"],
  get_context: ["continuity:read", "mcp:resources", "tenant:read"],
  get_changes: ["continuity:read", "mcp:resources", "tenant:read"],
  get_related: ["continuity:read", "mcp:resources", "tenant:read"],
  get_history: ["continuity:read", "mcp:resources", "tenant:read"],
  get_commitments: ["continuity:read", "mcp:resources", "tenant:read"],
  get_decisions: ["continuity:read", "mcp:resources", "tenant:read"],
  get_memory: ["continuity:read", "mcp:resources", "memory:read"],
  get_relevant_knowledge: ["continuity:read", "mcp:resources", "memory:read"],
  ask_twin: ["continuity:think"],
  assign_twin: ["continuity:think", "continuity:write"],
  get_prepared_work: ["continuity:read", "mcp:resources"],
  get_available_actions: ["continuity:read", "mcp:resources"],
  prepare_action: ["continuity:write"],
  get_action_plan: ["continuity:read", "mcp:resources"],
  approve_action: ["continuity:approve"],
  store_in_spine: ["continuity:write"],
  project_context: ["context:share"],
  relay_state: ["context:share"],
  handoff_agent: ["context:share"],
  delegate_action: ["continuity:write"],
};

const UNSCOPED_BRIDGE_READ_TOOLS = new Set([
  "get_my_continuity",
  "get_active_context",
  "get_my_focus",
  "get_context",
  "get_changes",
  "get_related",
  "get_history",
  "get_commitments",
  "get_decisions",
  "get_memory",
  "get_relevant_knowledge",
  "get_prepared_work",
  "get_available_actions",
  "get_action_plan",
]);

/**
 * Check if the given token scopes allow access to a specific tool.
 *
 * Rules:
 * - If tokenScopes is empty or undefined, access is granted (legacy API key / service binding).
 * - If tokenScopes contains "mcp:tools", all tools are allowed (superscope).
 * - Otherwise, the token must have at least one scope from the tool's required scopes.
 */
export function hasToolScope(toolName: string, tokenScopes: string | undefined): boolean {
  // No scopes = legacy auth (API key, service binding) — allow all
  if (!tokenScopes || tokenScopes.trim() === "") return true;

  const scopes = new Set(tokenScopes.split(" ").filter(Boolean));

  // mcp:tools is the superscope — grants access to all tools
  if (scopes.has("mcp:tools")) return true;

  const requiredScopes = TOOL_SCOPE_MAP[toolName];
  if (!requiredScopes) {
    // Unknown tool — default to requiring mcp:tools
    return scopes.has("mcp:tools");
  }

  // Token must have at least one of the required scopes
  return requiredScopes.some((s) => scopes.has(s));
}

/**
 * Filter a list of tool definitions down to those accessible with the given scopes.
 * Useful for tools/list responses scoped to the client's access.
 */
export function filterToolsByScope<T extends { name: string }>(
  tools: T[],
  tokenScopes: string | undefined
): T[] {
  if (!tokenScopes || tokenScopes.trim() === "") return tools;
  return tools.filter((t) => hasToolScope(t.name, tokenScopes));
}

/** Scope check for the semantic Continuity Bridge facade. */
export function hasContinuityBridgeToolScope(
  toolName: string,
  tokenScopes: string | undefined
): boolean {
  // An unscoped credential can inspect its own continuity but can never
  // promote state, cross an exchange boundary, or approve/delegate work.
  if (!tokenScopes || tokenScopes.trim() === "") {
    return UNSCOPED_BRIDGE_READ_TOOLS.has(toolName);
  }

  const scopes = new Set(tokenScopes.split(" ").filter(Boolean));
  if (toolName === "approve_action") {
    return scopes.has("continuity:approve");
  }
  if (toolName === "delegate_action") {
    return scopes.has("continuity:write") && scopes.has("context:share");
  }
  const requiredScopes = CONTINUITY_BRIDGE_SCOPE_MAP[toolName];
  if (!requiredScopes) return false;

  return requiredScopes.some((scope) => scopes.has(scope));
}

/** Filter the Bridge catalog without accidentally granting privileged tools. */
export function filterContinuityBridgeToolsByScope<T extends { name: string }>(
  tools: T[],
  tokenScopes: string | undefined
): T[] {
  return tools.filter((tool) => hasContinuityBridgeToolScope(tool.name, tokenScopes));
}
