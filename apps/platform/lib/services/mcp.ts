"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * MCP (Model Context Protocol) Service Client
 *
 * Manages:
 * - MCP server registry
 * - MCP tool discovery
 * - Semantic capabilities
 * - Tool permissions & access
 *
 * Services: services/mcp-pool, services/provider-management-mcp
 * Routes: /api/v1/mcp/*
 */

export interface MCPServer {
  id: string;
  name: string;
  description: string;
  uri: string;
  version: string;
  status: "active" | "inactive" | "error";
  tools: MCPTool[];
  resources?: MCPResource[];
  createdAt: string;
}

export interface MCPTool {
  id: string;
  serverId: string;
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  category: string;
  permissions: string[];
  tags: string[];
  costPerCall?: number;
}

export interface MCPResource {
  id: string;
  serverId: string;
  name: string;
  uri: string;
  mimeType: string;
  description?: string;
}

export interface MCPBinding {
  id: string;
  tenantId: string;
  serverId: string;
  toolIds: string[];
  status: "active" | "disabled";
  createdAt: string;
}

export interface MCPCapability {
  id: string;
  name: string;
  tools: MCPTool[];
  status: "available" | "beta" | "deprecated";
  semanticType: "read" | "write" | "execute" | "analyze";
}

export interface MCPGrant {
  id: string;
  tenantId: string;
  capabilityId: string;
  roleIds: string[];
  conditions?: {
    rateLimit?: number;
    timeWindow?: string;
    resourceFilter?: string;
  };
  grantedAt: string;
  grantedBy: string;
}

export interface MCPInvocation {
  id: string;
  tenantId: string;
  toolId: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  status: "success" | "failed" | "timeout";
  durationMs: number;
  costIncurred: number;
  invokedAt: string;
  invokedBy: string;
}

export class MCPClient extends ServiceClient {
  /**
   * List all registered MCP servers
   */
  async listServers(): Promise<MCPServer[]> {
    return this.get<MCPServer[]>("/mcp/servers");
  }

  async list(): Promise<MCPServer[]> {
    return this.listServers();
  }

  /**
   * Get a specific MCP server
   */
  async getServer(serverId: string): Promise<MCPServer> {
    return this.get<MCPServer>(`/mcp/servers/${serverId}`);
  }

  /**
   * Register a new MCP server
   */
  async registerServer(input: {
    name: string;
    description: string;
    uri: string;
    version: string;
  }): Promise<MCPServer> {
    return this.post<MCPServer>("/mcp/servers", input);
  }

  /**
   * Update MCP server registration
   */
  async updateServer(serverId: string, input: Partial<MCPServer>): Promise<MCPServer> {
    return this.patch<MCPServer>(`/mcp/servers/${serverId}`, input);
  }

  /**
   * Deregister an MCP server
   */
  async unregisterServer(serverId: string): Promise<void> {
    await this.delete(`/mcp/servers/${serverId}`);
  }

  /**
   * Discover tools across all MCP servers
   */
  async discoverTools(
    filterOrId?:
      | string
      | {
          category?: string;
          serverId?: string;
          tags?: string[];
        }
  ): Promise<MCPTool[]> {
    const filter = typeof filterOrId === "string" ? { serverId: filterOrId } : filterOrId;
    const params = filter ? `?${new URLSearchParams(filter as any)}` : "";
    return this.get<MCPTool[]>(`/mcp/tools${params}`);
  }

  /**
   * Get a specific tool
   */
  async getTool(toolId: string): Promise<MCPTool> {
    return this.get<MCPTool>(`/mcp/tools/${toolId}`);
  }

  /**
   * List available capabilities
   */
  async listCapabilities(): Promise<MCPCapability[]> {
    return this.get<MCPCapability[]>("/mcp/capabilities");
  }

  /**
   * Get a capability
   */
  async getCapability(capabilityId: string): Promise<MCPCapability> {
    return this.get<MCPCapability>(`/mcp/capabilities/${capabilityId}`);
  }

  /**
   * Bind MCP tools to tenant
   */
  async createBinding(input: {
    tenantId: string;
    serverId: string;
    toolIds: string[];
  }): Promise<MCPBinding> {
    return this.post<MCPBinding>("/mcp/bindings", input);
  }

  /**
   * List tenant MCP bindings
   */
  async listBindings(tenantId: string): Promise<MCPBinding[]> {
    return this.get<MCPBinding[]>(`/mcp/bindings?tenantId=${tenantId}`);
  }

  /**
   * Update MCP binding
   */
  async updateBinding(bindingId: string, input: Partial<MCPBinding>): Promise<MCPBinding> {
    return this.patch<MCPBinding>(`/mcp/bindings/${bindingId}`, input);
  }

  /**
   * Remove MCP binding
   */
  async removeBinding(bindingId: string): Promise<void> {
    await this.delete(`/mcp/bindings/${bindingId}`);
  }

  /**
   * Grant capability access to roles
   */
  async grantCapability(input: {
    tenantId: string;
    capabilityId: string;
    roleIds: string[];
    conditions?: MCPGrant["conditions"];
  }): Promise<MCPGrant> {
    return this.post<MCPGrant>("/mcp/grants", input);
  }

  /**
   * List capability grants for tenant
   */
  async listGrants(tenantId: string): Promise<MCPGrant[]> {
    return this.get<MCPGrant[]>(`/mcp/grants?tenantId=${tenantId}`);
  }

  /**
   * Revoke capability access
   */
  async revokeCapability(grantId: string): Promise<void> {
    await this.delete(`/mcp/grants/${grantId}`);
  }

  /**
   * Invoke an MCP tool
   */
  async invokeTool(input: {
    toolId: string;
    tenantId: string;
    params: Record<string, unknown>;
  }): Promise<MCPInvocation> {
    return this.post<MCPInvocation>("/mcp/invoke", input);
  }

  /**
   * Get tool invocation history
   */
  async getInvocationHistory(
    tenantId: string,
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<MCPInvocation>> {
    return this.get<PaginatedResponse<MCPInvocation>>(
      `/mcp/invocations?tenantId=${tenantId}&page=${page}&limit=${limit}`
    );
  }
}

export const mcpClient = new MCPClient();
