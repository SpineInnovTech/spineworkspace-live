"use client";

import { useCallback, useEffect, useState } from "react";
import { useProfile } from "@/lib/contexts/profile-context";
import {
  gatewayClient,
  tenantsClient,
  adminClient,
  connectorsClient,
  mcpClient,
  capabilitiesClient,
  knowledgeClient,
  memoryClient,
  governanceClient,
  observabilityClient,
  spineClient,
  agentsClient,
} from "@/lib/services";

/**
 * Hook to access all services with profile context
 * Automatically scopes all service calls to active profile
 */
export function useServices() {
  const { activeProfile, profileConfig } = useProfile();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (profileConfig) setIsReady(true);
  }, [profileConfig]);

  const withProfile = useCallback(
    async <T>(fn: () => Promise<T>): Promise<T> => {
      if (!isReady) throw new Error("Services not ready");
      return fn();
    },
    [isReady]
  );

  return {
    // Gateway
    gateway: {
      getHealth: () => withProfile(() => gatewayClient.getHealth()),
      checkAuth: () => withProfile(() => gatewayClient.checkAuth()),
    },

    // Tenants
    tenants: {
      list: () => withProfile(() => tenantsClient.list(activeProfile)),
      get: (id: string) => withProfile(() => tenantsClient.getTenant(id)),
      create: (name: string, tier?: string) =>
        withProfile(() =>
          tenantsClient.createTenant({
            name,
            profile: activeProfile,
            tier: tier as any,
          })
        ),
      update: (id: string, data: any) => withProfile(() => tenantsClient.updateTenant(id, data)),
    },

    // Admin
    admin: {
      users: {
        list: (tenantId: string) => withProfile(() => adminClient.listUsers(tenantId)),
        create: (tenantId: string, email: string, role: string) =>
          withProfile(() => adminClient.createUser({ tenantId, email, role, status: "active" })),
        delete: (userId: string) => withProfile(() => adminClient.deleteUser(userId)),
      },
      roles: {
        list: () => withProfile(() => adminClient.listRoles()),
        create: (name: string, permissions: string[]) =>
          withProfile(() => adminClient.createRole({ name, permissions })),
      },
      audit: {
        list: (tenantId: string) => withProfile(() => adminClient.getAuditLog(tenantId)),
      },
    },

    // Connectors
    connectors: {
      list: () => withProfile(() => connectorsClient.list()),
      get: (id: string) => withProfile(() => connectorsClient.getConnector(id)),
      create: (name: string, config: any) =>
        withProfile(() => connectorsClient.createConnector({ name, config })),
      sync: (connectorId: string) => withProfile(() => connectorsClient.syncConnector(connectorId)),
    },

    // MCP
    mcp: {
      list: () => withProfile(() => mcpClient.list()),
      tools: {
        discover: (mcpId: string) => withProfile(() => mcpClient.discoverTools(mcpId)),
      },
    },

    // Capabilities
    capabilities: {
      list: () => withProfile(() => capabilitiesClient.listCapabilities()),
      register: (name: string, schema: any) =>
        withProfile(() => capabilitiesClient.registerCapability({ name, schema })),
      execute: (capabilityId: string, params: any) =>
        withProfile(() => capabilitiesClient.executeCapability(capabilityId, params)),
    },

    // Knowledge
    knowledge: {
      search: (query: string) => withProfile(() => knowledgeClient.search(query)),
      upload: (file: File) => withProfile(() => knowledgeClient.uploadDocument(file)),
    },

    // Memory
    memory: {
      get: (sessionId: string) => withProfile(() => memoryClient.getSession(sessionId)),
      save: (sessionId: string, data: any) =>
        withProfile(() => memoryClient.saveSession(sessionId, data)),
    },

    // Governance
    governance: {
      policies: {
        list: () => withProfile(() => governanceClient.listPolicies()),
        create: (name: string, rules: any) =>
          withProfile(() => governanceClient.createPolicy({ name, rules })),
      },
      approvals: {
        list: () => withProfile(() => governanceClient.listProposals()),
        approve: (proposalId: string) =>
          withProfile(() => governanceClient.approveProposal(proposalId)),
      },
    },

    // Observability
    observability: {
      health: () => withProfile(() => observabilityClient.getSystemHealth()),
      metrics: (metricName: string) =>
        withProfile(() => observabilityClient.getMetrics(metricName)),
      events: () => withProfile(() => observabilityClient.getSecurityEvents()),
    },

    // Spine
    spine: {
      entities: {
        list: () => withProfile(() => spineClient.listEntities()),
        get: (id: string) => withProfile(() => spineClient.getEntity(id)),
        create: (type: string, data: any) =>
          withProfile(() => spineClient.createEntity({ type, data })),
      },
      relationships: {
        list: () => withProfile(() => spineClient.listRelationships()),
      },
    },

    // Agents
    agents: {
      list: () => withProfile(() => agentsClient.listAgents()),
      deploy: (config: any) => withProfile(() => agentsClient.deployAgent(config)),
      execute: (agentId: string, input: any) =>
        withProfile(() => agentsClient.executeAgent(agentId, input)),
    },

    // Metadata
    meta: {
      profile: activeProfile,
      isReady,
      config: profileConfig,
    },
  };
}
