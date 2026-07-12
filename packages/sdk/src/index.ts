declare const process: { env: Record<string, string | undefined> };
/**
 * @integratewise/sdk — IntegrateWise Platform SDK
 * 
 * The unified client for consuming IntegrateWise platform capabilities.
 * 
 * Usage:
 * ```typescript
 * const client = new IntegrateWise({
 *   baseUrl: "https://api.integratewise.com",
 *   token: "your-jwt-token",
 * });
 * 
 * // Discover capabilities
 * const results = await client.capability.discover({
 *   query: "salesforce",
 *   limit: 10,
 * });
 * 
 * // Execute a capability
 * const result = await client.capability.execute({
 *   capabilityId: "salesforce:read-accounts",
 *   input: { limit: 10 },
 *   context: client.context,
 *   mode: "immediate",
 * });
 * 
 * // Store memory
 * await client.memory.store({
 *   type: "semantic",
 *   content: { insight: "..." },
 *   tags: ["sales", "important"],
 * });
 * 
 * // Create proposal
 * const proposal = await client.proposals.create({
 *   action: "update-contact",
 *   reasoning: "Contact moved to new company",
 *   data: { contactId: "123", company: "Acme" },
 *   context: client.context,
 * });
 * 
 * await client.proposals.approve(proposal.id);
 * ```
 */

import type { PlatformContext } from "./contracts";
import { IntegrateWiseAccounts } from "./accounts";
import { IntegrateWiseCapability } from "./capability";
import { IntegrateWiseMemory } from "./memory";
import { IntegrateWiseProposals } from "./proposals";

export interface IntegrateWiseClientConfig {
  /** Gateway base URL */
  baseUrl: string;

  /** JWT token for authentication */
  token: string;

  /** User/tenant context */
  context: PlatformContext;
}

export class IntegrateWise {
  /** Account & organization management */
  accounts: IntegrateWiseAccounts;

  /** Capability discovery & execution */
  capability: IntegrateWiseCapability;

  /** Memory & context management */
  memory: IntegrateWiseMemory;

  /** Proposal & approval management */
  proposals: IntegrateWiseProposals;

  /** Platform context */
  context: PlatformContext;

  constructor(config: IntegrateWiseClientConfig) {
    this.context = config.context;

    const { baseUrl, token } = config;
    const tenantId = config.context.identity.tenantId;

    this.accounts = new IntegrateWiseAccounts(baseUrl, token);
    this.capability = new IntegrateWiseCapability(baseUrl, token, config.context);
    this.memory = new IntegrateWiseMemory(baseUrl, token, tenantId);
    this.proposals = new IntegrateWiseProposals(baseUrl, token, tenantId);
  }

  /**
   * Create a client instance from environment variables
   * 
   * Required env vars:
   * - INTEGRATEWISE_BASE_URL
   * - INTEGRATEWISE_TOKEN
   * - INTEGRATEWISE_USER_ID
   * - INTEGRATEWISE_TENANT_ID
   * - INTEGRATEWISE_ORG_ID
   */
  static fromEnv(): IntegrateWise {
    const baseUrl = process.env.INTEGRATEWISE_BASE_URL;
    const token = process.env.INTEGRATEWISE_TOKEN;
    const userId = process.env.INTEGRATEWISE_USER_ID;
    const tenantId = process.env.INTEGRATEWISE_TENANT_ID;
    const orgId = process.env.INTEGRATEWISE_ORG_ID;

    if (!baseUrl || !token || !userId || !tenantId || !orgId) {
      throw new Error(
        "Missing required environment variables: " +
        "INTEGRATEWISE_BASE_URL, INTEGRATEWISE_TOKEN, INTEGRATEWISE_USER_ID, " +
        "INTEGRATEWISE_TENANT_ID, INTEGRATEWISE_ORG_ID"
      );
    }

    return new IntegrateWise({
      baseUrl,
      token,
      context: {
        identity: {
          userId,
          tenantId,
          organizationId: orgId,
        },
        request: {
          id: `req-${Date.now()}`,
          timestamp: Date.now(),
          version: "1.0",
        },
      },
    });
  }
}

// Export all contracts
export * from "./contracts";
export * from "./accounts";
export * from "./capability";
export * from "./memory";
export * from "./proposals";
export * from "./types";

// Export default client
export default IntegrateWise;
