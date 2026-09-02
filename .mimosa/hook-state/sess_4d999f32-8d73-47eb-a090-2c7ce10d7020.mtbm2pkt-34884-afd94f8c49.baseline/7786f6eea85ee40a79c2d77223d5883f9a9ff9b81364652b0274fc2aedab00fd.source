"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Admin Service Client
 *
 * Manages:
 * - User lifecycle & roles
 * - Permissions & access control
 * - Policies & approvals
 * - Audit logging
 *
 * Service: services/admin
 * Routes: /api/v1/admin/*
 */

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: "admin" | "operator" | "analyst" | "guest";
  status: "active" | "suspended" | "archived";
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  createdAt: string;
}

export interface Permission {
  id: string;
  action: string;
  resource: string;
  scope: "tenant" | "org" | "global";
  description: string;
}

export interface RoleAssignment {
  userId: string;
  roleId: string;
  tenantId?: string;
  assignedAt: string;
  assignedBy: string;
}

export interface AuditEvent {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  status: "success" | "failure";
  details?: Record<string, unknown>;
  timestamp: string;
}

export interface Policy {
  id: string;
  name: string;
  type: "access" | "data" | "security";
  rules: PolicyRule[];
  status: "active" | "draft" | "archived";
  createdAt: string;
}

export interface PolicyRule {
  condition: string;
  action: string;
  effect: "allow" | "deny";
}

export interface Approval {
  id: string;
  requestId: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  reason?: string;
  createdAt: string;
  respondedAt?: string;
}

export class AdminClient extends ServiceClient {
  /**
   * List all users
   */
  async listUsers(pageOrTenantId?: number | string, limit = 20): Promise<PaginatedResponse<User>> {
    const page = typeof pageOrTenantId === "number" ? pageOrTenantId : 1;
    const tenantQuery = typeof pageOrTenantId === "string" ? `&tenantId=${pageOrTenantId}` : "";
    return this.get<PaginatedResponse<User>>(
      `/admin/users?page=${page}&limit=${limit}${tenantQuery}`
    );
  }

  /**
   * Get a single user
   */
  async getUser(userId: string): Promise<User> {
    return this.get<User>(`/admin/users/${userId}`);
  }

  /**
   * Create a new user
   */
  async createUser(input: {
    email: string;
    name?: string;
    role: string;
    tenantId?: string;
    status?: string;
    avatar?: string;
  }): Promise<User> {
    const name = input.name || input.email.split("@")[0];
    return this.post<User>("/admin/users", { ...input, name });
  }

  /**
   * Update a user
   */
  async updateUser(userId: string, input: Partial<User>): Promise<User> {
    return this.patch<User>(`/admin/users/${userId}`, input);
  }

  /**
   * Delete a user
   */
  async deleteUser(userId: string): Promise<void> {
    await this.delete(`/admin/users/${userId}`);
  }

  /**
   * Suspend a user
   */
  async suspendUser(userId: string, reason?: string): Promise<User> {
    return this.put<User>(`/admin/users/${userId}`, {
      status: "suspended",
      reason,
    });
  }

  /**
   * List user roles
   */
  async listRoles(): Promise<UserRole[]> {
    return this.get<UserRole[]>("/admin/roles");
  }

  /**
   * Create a new role
   */
  async createRole(input: {
    name: string;
    description?: string;
    permissions: string[];
  }): Promise<UserRole> {
    const description = input.description || input.name;
    return this.post<UserRole>("/admin/roles", { ...input, description });
  }

  /**
   * Get a role
   */
  async getRole(roleId: string): Promise<UserRole> {
    return this.get<UserRole>(`/admin/roles/${roleId}`);
  }

  /**
   * Assign role to user
   */
  async assignRole(userId: string, roleId: string, tenantId?: string): Promise<RoleAssignment> {
    return this.post<RoleAssignment>("/admin/role-assignments", {
      userId,
      roleId,
      tenantId,
    });
  }

  /**
   * Revoke role from user
   */
  async revokeRole(userId: string, roleId: string): Promise<void> {
    await this.delete(`/admin/role-assignments/${userId}/${roleId}`);
  }

  /**
   * List permissions
   */
  async listPermissions(): Promise<Permission[]> {
    return this.get<Permission[]>("/admin/permissions");
  }

  /**
   * Get audit events
   */
  async getAuditEvents(
    page = 1,
    limit = 50,
    filters?: {
      userId?: string;
      action?: string;
      resource?: string;
      startDate?: string;
      endDate?: string;
    }
  ): Promise<PaginatedResponse<AuditEvent>> {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      ...Object.fromEntries(Object.entries(filters || {}).map(([k, v]) => [k, String(v)])),
    });
    return this.get<PaginatedResponse<AuditEvent>>(`/admin/audit?${params}`);
  }

  /**
   * Get audit log helper returning array
   */
  async getAuditLog(tenantId?: string): Promise<AuditEvent[]> {
    const res = await this.getAuditEvents(1, 50, tenantId ? { resource: tenantId } : undefined);
    return res.items || [];
  }

  /**
   * List policies
   */
  async listPolicies(): Promise<Policy[]> {
    return this.get<Policy[]>("/admin/policies");
  }

  /**
   * Create a policy
   */
  async createPolicy(input: Omit<Policy, "id" | "createdAt">): Promise<Policy> {
    return this.post<Policy>("/admin/policies", input);
  }

  /**
   * Update a policy
   */
  async updatePolicy(policyId: string, input: Partial<Policy>): Promise<Policy> {
    return this.patch<Policy>(`/admin/policies/${policyId}`, input);
  }

  /**
   * List approvals
   */
  async listApprovals(status?: "pending" | "approved" | "rejected"): Promise<Approval[]> {
    const query = status ? `?status=${status}` : "";
    return this.get<Approval[]>(`/admin/approvals${query}`);
  }

  /**
   * Approve a request
   */
  async approveRequest(approvalId: string, reason?: string): Promise<Approval> {
    return this.post<Approval>(`/admin/approvals/${approvalId}/approve`, { reason });
  }

  /**
   * Reject a request
   */
  async rejectRequest(approvalId: string, reason: string): Promise<Approval> {
    return this.post<Approval>(`/admin/approvals/${approvalId}/reject`, { reason });
  }
}

export const adminClient = new AdminClient();
