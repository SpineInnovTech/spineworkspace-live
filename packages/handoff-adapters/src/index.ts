/**
 * Handoff Adapters — serialize and dispatch canonical HandoffPackages
 * to target execution formats.
 *
 * v3.7: JSON adapter only. Future: MCP, OpenClaw, LangGraph, Zapier, n8n.
 */

export { JsonAdapter } from "./json-adapter.js";
export type { HandoffAdapter, DispatchResult } from "./types.js";
