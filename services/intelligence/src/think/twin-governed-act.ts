import {
  deriveWorkspaceId,
  dispatchViaGovernedChain,
  GovernedDispatchError,
  type GovernedDispatchBindings,
  extractSalesforceUpdateFields,
  resolveSalesforceAccountRef,
  resolveTwinGovernedCapability,
  twinCanUseGovernedChain,
} from "@spineworkspace/capability";

export interface TwinActGovernedBindings extends GovernedDispatchBindings {
  /** Canonical Govern worker (`/v1/capability/prepare`), not the in-process check-only govern shim. */
  CAPABILITY_GOVERN?: Fetcher;
}

export interface TwinActExecuteInput {
  tenantId: string;
  userId: string;
  role: string;
  actionKey: string;
  entityType?: string;
  entityId?: string;
  parameters: Record<string, unknown>;
  correlationId: string;
}

function governedEnv(bindings: TwinActGovernedBindings): GovernedDispatchBindings {
  return {
    GOVERN: bindings.CAPABILITY_GOVERN,
    HERMES: bindings.HERMES,
    SERVICE_SECRET: bindings.SERVICE_SECRET,
  };
}

export function twinActCanUseHermesChain(
  bindings: TwinActGovernedBindings,
  actionKey: string,
  serviceSecret: string
): boolean {
  if (!bindings.CAPABILITY_GOVERN || !bindings.HERMES) return false;
  return twinCanUseGovernedChain(governedEnv(bindings), actionKey, serviceSecret);
}

export async function executeTwinActViaGovernedChain(
  bindings: TwinActGovernedBindings,
  input: TwinActExecuteInput
): Promise<Record<string, unknown>> {
  const mapping = resolveTwinGovernedCapability(input.actionKey);
  if (!mapping) {
    throw new GovernedDispatchError(400, "unsupported_governed_action", "Action is not governed.");
  }
  const salesforceAccountRef = resolveSalesforceAccountRef(input.entityId, input.parameters);
  if (!salesforceAccountRef) {
    throw new GovernedDispatchError(
      409,
      "missing_salesforce_account",
      "A Salesforce accountId (or Salesforce entity_id) is required for this action."
    );
  }
  const actor = {
    tenantId: input.tenantId,
    userId: input.userId,
    role: input.role || "Member",
  };
  return dispatchViaGovernedChain(governedEnv(bindings), {
    actor,
    correlationId: input.correlationId,
    origin: "twin",
    workspaceId: deriveWorkspaceId(actor),
    salesforceAccountRef,
    semanticCapabilityId: mapping.semanticCapabilityId,
    execution: {
      capabilityId: mapping.capabilityId,
      activeContext: {
        entityType: input.entityType,
        entityId: input.entityId,
      },
      request: {
        data: extractSalesforceUpdateFields(input.parameters),
      },
    },
  });
}
