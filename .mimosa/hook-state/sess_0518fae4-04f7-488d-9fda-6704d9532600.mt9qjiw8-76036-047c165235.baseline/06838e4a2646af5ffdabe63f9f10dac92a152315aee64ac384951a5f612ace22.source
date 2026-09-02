"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Governance Service Client
 *
 * Manages:
 * - Policies & rules
 * - Request approval workflows
 * - Execution control & guardrails
 * - Audit trail
 *
 * Services: services/admin, services/twin-orchestrator
 * Routes: /api/v1/governance/*
 */

export interface Policy {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  type: "access" | "data" | "execution" | "resource";
  status: "active" | "draft" | "archived";
  rules: PolicyRule[];
  priority: number;
  createdAt: string;
  createdBy: string;
}

export interface PolicyRule {
  id: string;
  condition: string;
  action: string;
  effect: "allow" | "deny";
  priority: number;
}

export interface Proposal {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  type: "connector_connection" | "policy_change" | "permission_grant" | "workflow_execution";
  requestedBy: string;
  status: "draft" | "submitted" | "approved" | "rejected" | "executing" | "completed";
  proposedChanges: Record<string, unknown>;
  context?: Record<string, unknown>;
  createdAt: string;
  submittedAt?: string;
  requiredApprovals: number;
  approvals: Approval[];
  rejectionReason?: string;
  executedAt?: string;
}

export interface Approval {
  id: string;
  proposalId: string;
  approver: string;
  status: "pending" | "approved" | "rejected";
  reason?: string;
  respondedAt?: string;
}

export interface AuditEvent {
  id: string;
  tenantId: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  status: "success" | "failure";
  details: Record<string, unknown>;
  timestamp: string;
}

export interface ExecutionControl {
  id: string;
  tenantId: string;
  workflowId: string;
  maxExecutionTime: number;
  maxRetries: number;
  timeoutAction: "cancel" | "extend" | "notify";
  guardrails: Guardrail[];
}

export interface Guardrail {
  type: "rate_limit" | "cost_limit" | "resource_limit" | "data_access";
  limit: number;
  window?: string;
  action: "warn" | "throttle" | "block";
}

export interface ComplianceReport {
  id: string;
  tenantId: string;
  reportType: "policy_violations" | "audit_summary" | "approval_metrics";
  period: { from: string; to: string };
  findings: Record<string, unknown>;
  generatedAt: string;
}

export class GovernanceClient extends ServiceClient {
  /**
   * List policies
   */
  async listPolicies(tenantId = "default", status?: string): Promise<Policy[]> {
    const query = status ? `?status=${status}` : "";
    return this.get<Policy[]>(`/governance/policies?tenantId=${tenantId}${query}`);
  }

  /**
   * Get a policy
   */
  async getPolicy(policyId: string): Promise<Policy> {
    return this.get<Policy>(`/governance/policies/${policyId}`);
  }

  /**
   * Create a policy
   */
  async createPolicy(input: any): Promise<Policy> {
    return this.post<Policy>("/governance/policies", {
      tenantId: "default",
      type: "access",
      description: input.name,
      priority: 1,
      ...input,
    });
  }

  /**
   * Update a policy
   */
  async updatePolicy(policyId: string, input: Partial<Policy>): Promise<Policy> {
    return this.patch<Policy>(`/governance/policies/${policyId}`, input);
  }

  /**
   * Delete a policy
   */
  async deletePolicy(policyId: string): Promise<void> {
    await this.delete(`/governance/policies/${policyId}`);
  }

  /**
   * Submit a proposal
   */
  async submitProposal(
    input: Omit<Proposal, "id" | "status" | "createdAt" | "submittedAt" | "approvals">
  ): Promise<Proposal> {
    return this.post<Proposal>("/governance/proposals", input);
  }

  /**
   * Get a proposal
   */
  async getProposal(proposalId: string): Promise<Proposal> {
    return this.get<Proposal>(`/governance/proposals/${proposalId}`);
  }

  /**
   * List proposals
   */
  async listProposals(
    tenantId = "default",
    status?: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Proposal>> {
    const query = new URLSearchParams({
      tenantId,
      ...(status && { status }),
      page: String(page),
      limit: String(limit),
    });
    return this.get<PaginatedResponse<Proposal>>(`/governance/proposals?${query}`);
  }

  /**
   * Approve a proposal
   */
  async approveProposal(proposalId: string, reason?: string): Promise<Proposal> {
    return this.post<Proposal>(`/governance/proposals/${proposalId}/approve`, { reason });
  }

  /**
   * Reject a proposal
   */
  async rejectProposal(proposalId: string, reason: string): Promise<Proposal> {
    return this.post<Proposal>(`/governance/proposals/${proposalId}/reject`, { reason });
  }

  /**
   * Execute an approved proposal
   */
  async executeProposal(proposalId: string): Promise<Proposal> {
    return this.post<Proposal>(`/governance/proposals/${proposalId}/execute`, {});
  }

  /**
   * Get audit events
   */
  async getAuditEvents(
    tenantId: string,
    filters?: {
      userId?: string;
      action?: string;
      resource?: string;
      startDate?: string;
      endDate?: string;
    },
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<AuditEvent>> {
    const query = new URLSearchParams({
      tenantId,
      page: String(page),
      limit: String(limit),
      ...Object.fromEntries(Object.entries(filters || {}).map(([k, v]) => [k, String(v)])),
    });
    return this.get<PaginatedResponse<AuditEvent>>(`/governance/audit?${query}`);
  }

  /**
   * Get execution control for workflow
   */
  async getExecutionControl(workflowId: string): Promise<ExecutionControl> {
    return this.get<ExecutionControl>(`/governance/execution-control/${workflowId}`);
  }

  /**
   * Set execution control for workflow
   */
  async setExecutionControl(input: Omit<ExecutionControl, "id">): Promise<ExecutionControl> {
    return this.post<ExecutionControl>("/governance/execution-control", input);
  }

  /**
   * Generate compliance report
   */
  async generateComplianceReport(input: {
    tenantId: string;
    reportType: ComplianceReport["reportType"];
    period: { from: string; to: string };
  }): Promise<ComplianceReport> {
    return this.post<ComplianceReport>("/governance/compliance/report", input);
  }

  /**
   * Get compliance report
   */
  async getComplianceReport(reportId: string): Promise<ComplianceReport> {
    return this.get<ComplianceReport>(`/governance/compliance/report/${reportId}`);
  }

  /**
   * Check policy violations
   */
  async checkViolations(
    tenantId: string,
    action: string,
    resource: string
  ): Promise<{ violations: PolicyRule[]; allowed: boolean }> {
    return this.get<{ violations: PolicyRule[]; allowed: boolean }>(
      `/governance/check?tenantId=${tenantId}&action=${action}&resource=${resource}`
    );
  }
}

export const governanceClient = new GovernanceClient();
