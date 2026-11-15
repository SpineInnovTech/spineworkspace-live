"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Agents Service Client
 *
 * Manages:
 * - Agent registry & discovery
 * - Agent deployment & lifecycle
 * - Agent configuration
 * - Agent execution logs
 *
 * Service: services/agent-registry, services/iw-agent-runtime
 * Routes: /api/v1/agents/*
 */

export interface Agent {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  type: "assistant" | "automation" | "integration" | "analytics";
  status: "draft" | "published" | "paused" | "archived";
  version: string;
  config: AgentConfig;
  capabilities: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface AgentConfig {
  /**
   * Runtime configuration is semantic. Model/provider selection is hidden
   * beneath the Twin and resolved automatically by the intelligence router.
   */
  runtime?: "hermes";
  skills?: string[];
  capabilities?: string[];
  toolsets?: string[];
  systemPrompt?: string;
  tools: AgentTool[];
  memoryConfig?: {
    type: "short_term" | "long_term" | "hybrid";
    maxMemories: number;
    ttl?: number;
  };
  raiseConfig?: {
    enabled: boolean;
    threshold?: number;
  };
}

export interface AgentTool {
  id: string;
  name: string;
  description: string;
  params: Record<string, ToolParam>;
}

export interface ToolParam {
  type: string;
  required: boolean;
  description: string;
  default?: unknown;
}

export interface AgentDeployment {
  id: string;
  agentId: string;
  environment: "development" | "staging" | "production";
  status: "deploying" | "active" | "failed" | "rolling-back";
  version: string;
  deployedAt: string;
  deployedBy: string;
  config: AgentConfig;
  replicas: number;
  errorMessage?: string;
}

export interface AgentExecution {
  id: string;
  agentId: string;
  tenantId: string;
  sessionId?: string;
  status: "pending" | "running" | "completed" | "failed";
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  executionTime: number;
  costsIncurred: number;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
  logs: LogEntry[];
}

export interface LogEntry {
  timestamp: string;
  level: "debug" | "info" | "warn" | "error";
  message: string;
  context?: Record<string, unknown>;
}

export interface AgentMetrics {
  agentId: string;
  period: { from: string; to: string };
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageExecutionTime: number;
  totalCosts: number;
  successRate: number;
}

export interface AgentTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  baseConfig: AgentConfig;
  requiredTools: string[];
  documentation?: string;
  tags: string[];
}

export class AgentsClient extends ServiceClient {
  /**
   * List agents
   */
  async listAgents(
    tenantId = "default",
    type?: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Agent>> {
    const query = new URLSearchParams({
      tenantId,
      ...(type && { type }),
      page: String(page),
      limit: String(limit),
    });
    return this.get<PaginatedResponse<Agent>>(`/agents?${query}`);
  }

  /**
   * Get an agent
   */
  async getAgent(agentId: string): Promise<Agent> {
    return this.get<Agent>(`/agents/${agentId}`);
  }

  /**
   * Create an agent
   */
  async createAgent(
    input: Omit<Agent, "id" | "status" | "version" | "createdAt" | "updatedAt">
  ): Promise<Agent> {
    return this.post<Agent>("/agents", input);
  }

  /**
   * Update an agent
   */
  async updateAgent(agentId: string, input: Partial<Agent>): Promise<Agent> {
    return this.patch<Agent>(`/agents/${agentId}`, input);
  }

  /**
   * Publish an agent
   */
  async publishAgent(agentId: string): Promise<Agent> {
    return this.put<Agent>(`/agents/${agentId}`, { status: "published" });
  }

  /**
   * Pause an agent
   */
  async pauseAgent(agentId: string): Promise<Agent> {
    return this.put<Agent>(`/agents/${agentId}`, { status: "paused" });
  }

  /**
   * Archive an agent
   */
  async archiveAgent(agentId: string): Promise<Agent> {
    return this.put<Agent>(`/agents/${agentId}`, { status: "archived" });
  }

  /**
   * Deploy an agent
   */
  async deployAgent(input: any): Promise<AgentDeployment> {
    return this.post<AgentDeployment>("/agents/deployments", {
      environment: "production",
      agentId: input.agentId || "default",
      ...input,
    });
  }

  /**
   * Get deployment
   */
  async getDeployment(deploymentId: string): Promise<AgentDeployment> {
    return this.get<AgentDeployment>(`/agents/deployments/${deploymentId}`);
  }

  /**
   * List deployments for agent
   */
  async listDeployments(agentId: string): Promise<AgentDeployment[]> {
    return this.get<AgentDeployment[]>(`/agents/${agentId}/deployments`);
  }

  /**
   * Rollback deployment
   */
  async rollbackDeployment(deploymentId: string, toVersion: string): Promise<AgentDeployment> {
    return this.post<AgentDeployment>(`/agents/deployments/${deploymentId}/rollback`, {
      toVersion,
    });
  }

  /**
   * Execute an agent
   */
  async executeAgent(
    inputOrId:
      | string
      | {
          agentId: string;
          tenantId?: string;
          sessionId?: string;
          input: Record<string, unknown>;
        },
    inputData?: any
  ): Promise<AgentExecution> {
    if (typeof inputOrId === "string") {
      return this.post<AgentExecution>("/agents/execute", {
        agentId: inputOrId,
        tenantId: "default",
        input: inputData || {},
      });
    }
    return this.post<AgentExecution>("/agents/execute", {
      tenantId: inputOrId.tenantId || "default",
      ...inputOrId,
    });
  }

  /**
   * Get execution
   */
  async getExecution(executionId: string): Promise<AgentExecution> {
    return this.get<AgentExecution>(`/agents/executions/${executionId}`);
  }

  /**
   * List executions for agent
   */
  async listExecutions(
    agentId: string,
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<AgentExecution>> {
    return this.get<PaginatedResponse<AgentExecution>>(
      `/agents/${agentId}/executions?page=${page}&limit=${limit}`
    );
  }

  /**
   * Get agent metrics
   */
  async getMetrics(agentId: string, from: string, to: string): Promise<AgentMetrics> {
    return this.get<AgentMetrics>(`/agents/${agentId}/metrics?from=${from}&to=${to}`);
  }

  /**
   * List agent templates
   */
  async listTemplates(category?: string): Promise<AgentTemplate[]> {
    const query = category ? `?category=${category}` : "";
    return this.get<AgentTemplate[]>(`/agents/templates${query}`);
  }

  /**
   * Get agent template
   */
  async getTemplate(templateId: string): Promise<AgentTemplate> {
    return this.get<AgentTemplate>(`/agents/templates/${templateId}`);
  }

  /**
   * Create agent from template
   */
  async createFromTemplate(input: {
    tenantId: string;
    templateId: string;
    name: string;
    customConfig?: Partial<AgentConfig>;
  }): Promise<Agent> {
    return this.post<Agent>("/agents/from-template", input);
  }

  /**
   * Test agent configuration
   */
  async testAgent(input: {
    config: AgentConfig;
    testInput: Record<string, unknown>;
  }): Promise<AgentExecution> {
    return this.post<AgentExecution>("/agents/test", input);
  }

  /**
   * Get execution logs
   */
  async getExecutionLogs(executionId: string, level = "info"): Promise<LogEntry[]> {
    return this.get<LogEntry[]>(`/agents/executions/${executionId}/logs?level=${level}`);
  }
}

export const agentsClient = new AgentsClient();
