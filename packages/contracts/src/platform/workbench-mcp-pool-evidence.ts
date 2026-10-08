/**
 * Frontend-safe MCP Pool read projection — GET /api/v1/workbench/mcp-pool.
 */

export interface WorkbenchMcpPoolServiceSummary {
  id: string;
  name?: string;
  healthy?: boolean;
}

export interface WorkbenchMcpPoolCapabilitySummary {
  capability: string;
  serviceId?: string;
}

export interface WorkbenchMcpPoolEvidence {
  version: "workbench-mcp-pool-evidence.v1";
  generatedAt: string;
  poolHealthy: boolean;
  services: readonly WorkbenchMcpPoolServiceSummary[];
  capabilities: readonly WorkbenchMcpPoolCapabilitySummary[];
}
