"use client";

import { ServiceClient } from "./types";

/**
 * Capabilities Service Client
 *
 * Manages:
 * - Semantic capability registry
 * - Agent runtime management
 * - Workflow orchestration
 *
 * Services: services/intelligence, services/iw-agent-runtime, services/twin-orchestrator
 * Routes: /api/v1/capabilities/*
 */

export interface Capability {
  id: string;
  name: string;
  description: string;
  version: string;
  status: "available" | "beta" | "deprecated";
  inputs: CapabilityInput[];
  outputs: CapabilityOutput[];
  metadata?: Record<string, unknown>;
}

export interface CapabilityInput {
  name: string;
  type: string;
  required: boolean;
  description: string;
  schema?: Record<string, unknown>;
}

export interface CapabilityOutput {
  name: string;
  type: string;
  description: string;
  schema?: Record<string, unknown>;
}

export interface AgentSession {
  id: string;
  tenantId: string;
  agentId: string;
  status: "initializing" | "active" | "paused" | "completed" | "failed";
  context: Record<string, unknown>;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface AgentAction {
  id: string;
  sessionId: string;
  capabilityId: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  status: "pending" | "running" | "completed" | "failed";
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface WorkflowExecution {
  id: string;
  tenantId: string;
  workflowId: string;
  status: "pending" | "running" | "completed" | "failed";
  steps: WorkflowStep[];
  startedAt: string;
  completedAt?: string;
  resultData?: Record<string, unknown>;
  errorMessage?: string;
}

export interface WorkflowStep {
  id: string;
  executionId: string;
  capabilityId: string;
  status: "pending" | "running" | "completed" | "failed";
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export class CapabilitiesClient extends ServiceClient {
  /**
   * List all available capabilities
   */
  async listCapabilities(): Promise<Capability[]> {
    return this.get<Capability[]>("/capabilities");
  }

  /**
   * Get a specific capability
   */
  async getCapability(capabilityId: string): Promise<Capability> {
    return this.get<Capability>(`/capabilities/${capabilityId}`);
  }

  /**
   * Register a new capability
   */
  async registerCapability(input: any): Promise<Capability> {
    return this.post<Capability>("/capabilities", {
      description: input.description || input.name,
      version: "1.0.0",
      inputs: [],
      outputs: [],
      ...input,
    });
  }

  /**
   * Start an agent session
   */
  async startAgentSession(input: {
    tenantId: string;
    agentId: string;
    context?: Record<string, unknown>;
  }): Promise<AgentSession> {
    return this.post<AgentSession>("/capabilities/agents/sessions", input);
  }

  /**
   * Get agent session
   */
  async getAgentSession(sessionId: string): Promise<AgentSession> {
    return this.get<AgentSession>(`/capabilities/agents/sessions/${sessionId}`);
  }

  /**
   * Execute a capability within a session or standalone
   */
  async executeCapability(
    inputOrId:
      | string
      | {
          sessionId?: string;
          capabilityId: string;
          params: Record<string, unknown>;
        },
    params?: any
  ): Promise<AgentAction> {
    if (typeof inputOrId === "string") {
      return this.post<AgentAction>(`/capabilities/${inputOrId}/execute`, { params });
    }
    const sessionId = inputOrId.sessionId || "default";
    return this.post<AgentAction>(`/capabilities/agents/sessions/${sessionId}/execute`, {
      capabilityId: inputOrId.capabilityId,
      params: inputOrId.params,
    });
  }

  /**
   * Get agent action details
   */
  async getAgentAction(sessionId: string, actionId: string): Promise<AgentAction> {
    return this.get<AgentAction>(`/capabilities/agents/sessions/${sessionId}/actions/${actionId}`);
  }

  /**
   * Complete an agent session
   */
  async completeAgentSession(sessionId: string): Promise<AgentSession> {
    return this.put<AgentSession>(`/capabilities/agents/sessions/${sessionId}`, {
      status: "completed",
    });
  }

  /**
   * Start workflow execution
   */
  async startWorkflow(input: {
    tenantId: string;
    workflowId: string;
    context?: Record<string, unknown>;
  }): Promise<WorkflowExecution> {
    return this.post<WorkflowExecution>("/capabilities/workflows/executions", input);
  }

  /**
   * Get workflow execution
   */
  async getWorkflowExecution(executionId: string): Promise<WorkflowExecution> {
    return this.get<WorkflowExecution>(`/capabilities/workflows/executions/${executionId}`);
  }

  /**
   * Get workflow step
   */
  async getWorkflowStep(executionId: string, stepId: string): Promise<WorkflowStep> {
    return this.get<WorkflowStep>(
      `/capabilities/workflows/executions/${executionId}/steps/${stepId}`
    );
  }

  /**
   * Cancel workflow execution
   */
  async cancelWorkflow(executionId: string): Promise<WorkflowExecution> {
    return this.delete<WorkflowExecution>(`/capabilities/workflows/executions/${executionId}`);
  }
}

export const capabilitiesClient = new CapabilitiesClient();
