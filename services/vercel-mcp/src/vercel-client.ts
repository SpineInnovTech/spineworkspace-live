/**
 * Vercel MCP — API Client.
 *
 * Wraps the Vercel REST API with typed methods.
 * Uses the Vercel API token for authentication.
 *
 * API reference: https://vercel.com/docs/rest-api
 */

import type {
  Deployment,
  Project,
  Domain,
  EnvVariable,
  DeploymentListParams,
  ProjectCreateParams,
  EnvTarget,
} from "./types";

const VERCEL_API = "https://api.vercel.com";

export class VercelClient {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  private async request<T>(
    path: string,
    options: { method?: string; body?: unknown } = {},
  ): Promise<T> {
    const res = await fetch(`${VERCEL_API}${path}`, {
      method: options.method ?? "GET",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(
        `Vercel API ${res.status}: ${(err as any)?.error?.message || res.statusText}`,
      );
    }

    return res.json() as Promise<T>;
  }

  // ── Deployments ────────────────────────────────────────────────────────

  async listDeployments(params: DeploymentListParams = {}): Promise<Deployment[]> {
    const query = new URLSearchParams();
    if (params.projectId) query.set("projectId", params.projectId);
    if (params.limit) query.set("limit", String(params.limit));
    const qs = query.toString() ? `?${query}` : "";
    const data = await this.request<{ deployments: Deployment[] }>(
      `/v6/deployments${qs}`,
    );
    return data.deployments;
  }

  async getDeployment(uid: string): Promise<Deployment> {
    return this.request<Deployment>(`/v13/deployments/${uid}`);
  }

  async cancelDeployment(uid: string): Promise<Deployment> {
    return this.request<Deployment>(`/v13/deployments/${uid}/cancel`, {
      method: "PATCH",
    });
  }

  async deleteDeployment(uid: string): Promise<void> {
    await this.request(`/v13/deployments/${uid}`, { method: "DELETE" });
  }

  // ── Projects ───────────────────────────────────────────────────────────

  async listProjects(): Promise<Project[]> {
    const data = await this.request<{ projects: Project[] }>(
      "/v9/projects",
    );
    return data.projects;
  }

  async getProject(idOrName: string): Promise<Project> {
    return this.request<Project>(`/v9/projects/${idOrName}`);
  }

  async createProject(params: ProjectCreateParams): Promise<Project> {
    return this.request<Project>("/v9/projects", {
      method: "POST",
      body: params,
    });
  }

  async deleteProject(idOrName: string): Promise<void> {
    await this.request(`/v9/projects/${idOrName}`, { method: "DELETE" });
  }

  // ── Domains ────────────────────────────────────────────────────────────

  async listDomains(projectId: string): Promise<Domain[]> {
    const data = await this.request<{ domains: Domain[] }>(
      `/v9/projects/${projectId}/domains`,
    );
    return data.domains;
  }

  async addDomain(projectId: string, name: string): Promise<Domain> {
    return this.request<Domain>(`/v9/projects/${projectId}/domains`, {
      method: "POST",
      body: { name },
    });
  }

  async removeDomain(projectId: string, name: string): Promise<void> {
    await this.request(
      `/v9/projects/${projectId}/domains/${name}`,
      { method: "DELETE" },
    );
  }

  // ── Environment Variables ──────────────────────────────────────────────

  async listEnvVars(projectId: string): Promise<EnvVariable[]> {
    const data = await this.request<{ envs: EnvVariable[] }>(
      `/v9/projects/${projectId}/env`,
    );
    return data.envs;
  }

  async createEnvVar(
    projectId: string,
    key: string,
    value: string,
    targets: EnvTarget[],
  ): Promise<EnvVariable> {
    return this.request<EnvVariable>(`/v9/projects/${projectId}/env`, {
      method: "POST",
      body: { key, value, target: targets },
    });
  }

  async deleteEnvVar(projectId: string, envId: string): Promise<void> {
    await this.request(
      `/v9/projects/${projectId}/env/${envId}`,
      { method: "DELETE" },
    );
  }

  // ── Health ─────────────────────────────────────────────────────────────

  async health(): Promise<boolean> {
    try {
      await this.request("/v2/user");
      return true;
    } catch {
      return false;
    }
  }
}
