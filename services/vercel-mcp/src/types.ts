/**
 * Vercel MCP — domain types.
 *
 * Canonical types for Vercel API interactions:
 * deployments, projects, domains, environment variables.
 */

// ─── Deployment ──────────────────────────────────────────────────────────────

export type DeploymentState =
  | "BUILDING"
  | "ERROR"
  | "INITIALIZING"
  | "QUEUED"
  | "READY"
  | "CANCELED";

export interface Deployment {
  uid: string;
  name: string;
  url: string;
  state: DeploymentState;
  projectId: string;
  createdAt: number;
  readyState?: DeploymentState;
  target?: string;
  alias?: string[];
}

export interface DeploymentListParams {
  projectId?: string;
  limit?: number;
}

// ─── Project ─────────────────────────────────────────────────────────────────

export interface Project {
  id: string;
  name: string;
  framework: string | null;
  link?: { type: string; repo: string; repoId?: number; ref?: string };
  latestDeployments?: Deployment[];
  createdAt: number;
  updatedAt: number;
}

export interface ProjectCreateParams {
  name: string;
  framework?: string;
  gitRepository?: { type: string; repo: string };
}

// ─── Domain ──────────────────────────────────────────────────────────────────

export type DomainStatus = "verified" | "pending" | "error";

export interface Domain {
  name: string;
  apexName: string;
  projectId: string;
  verified: boolean;
  createdAt?: number;
  redirect?: string;
  redirectStatusCode?: number;
}

// ─── Environment Variable ────────────────────────────────────────────────────

export type EnvTarget = "development" | "preview" | "production";

export interface EnvVariable {
  key: string;
  value: string;
  target: EnvTarget[];
  configurationId?: string | null;
  createdAt?: number;
  updatedAt?: number;
}

// ─── API Response ────────────────────────────────────────────────────────────

export interface VercelApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
