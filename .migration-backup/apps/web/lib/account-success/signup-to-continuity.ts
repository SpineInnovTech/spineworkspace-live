/**
 * Account Success signup-to-continuity.
 *
 * One governed sequence. Discovery does not bind or ingest. A proposal is not
 * execution. Only a reconciled outcome may continue as complete. CSM and TAM
 * share the account and the work.
 */
import {
  ACCOUNT_SUCCESS_RESPONSIBILITIES,
  accountSuccessResponsibility,
  type AccountSuccessResponsibilityId,
} from "@spineworkspace/workbench-config";
import { signupDataLoadPlan, type SignupDataLoad } from "@spineworkspace/types";

export { ACCOUNT_SUCCESS_RESPONSIBILITIES, accountSuccessResponsibility };
export type { AccountSuccessResponsibilityId };

export const ACCOUNT_SUCCESS_JOURNEY_STAGES = [
  "signup",
  "one_access",
  "tenant",
  "workspace",
  "role",
  "empty_workbench",
  "host_discovery",
  "consent",
  "connection_binding",
  "workspace_connections",
  "capability_projection",
  "initial_ingestion",
  "entity_resolution",
  "account_unification",
  "business_context",
  "account_success_projection",
  "account_portfolio",
  "account_360",
  "work",
  "cross_domain_context",
  "twin",
  "proposal",
  "capability_resolution",
  "governance",
  "approval",
  "hermes",
  "provider",
  "readback",
  "reconciliation",
  "pipeline",
  "spine",
  "projection_refresh",
  "next_work",
] as const;

export type AccountSuccessJourneyStage = (typeof ACCOUNT_SUCCESS_JOURNEY_STAGES)[number];

export const CONNECTION_ADMISSION = ["discovered", "admissible", "consented", "bound", "active"] as const;
export type ConnectionAdmission = (typeof CONNECTION_ADMISSION)[number];

export const SIGNUP_CASES = ["existing_organization", "invited_user", "new_customer"] as const;
export type SignupCase = (typeof SIGNUP_CASES)[number];

export const ORGANIZATION_FIELDS = [
  "companyName",
  "primaryDomain",
  "country",
  "timezone",
  "industry",
  "companySize",
] as const;

export type OrganizationBoundary = Record<(typeof ORGANIZATION_FIELDS)[number], string>;

export const EMPTY_ACCOUNT_SUCCESS_HOME = {
  title: "No customer context yet",
  body: "Connect your existing tools to build your Account Success workspace.",
} as const;

export const HOST_DISCOVERY_PROMPT = {
  title: "Discover connected tools",
  body: "Discovery does not create a binding or ingest data.",
} as const;

export const CONNECTED_LOVABLE_PROJECT = {
  id: "7961e42c-9b6e-465a-aaa1-e798fdba1f14",
  editorUrl: "https://lovable.dev/projects/7961e42c-9b6e-465a-aaa1-e798fdba1f14",
} as const;

const SECRET_FIELDS = ["token", "accessToken", "refreshToken", "credential", "secret", "apiKey"] as const;

export interface DiscoveredConnection {
  provider: string;
  hostId: string;
  providerAccount: string;
  ownership: "host" | "direct";
  admission: ConnectionAdmission;
  capabilities: ReadonlyArray<{ id: string; access: "read" | "write"; approvalRequired: boolean }>;
}

export interface ConnectionBindingRecord {
  id: string;
  tenantId: string;
  workspaceId: string;
  principalId: string;
  hostId: string;
  provider: string;
  providerAccount: string;
  scopes: readonly string[];
  consent: true;
  ownership: "host" | "direct";
}

export interface SourceRecord {
  source: string;
  externalId: string;
}

export interface UnifiedAccount {
  accountId: string;
  sources: readonly SourceRecord[];
}

export type ExecutionStatus =
  | "none"
  | "dispatching"
  | "provider_acknowledged"
  | "reconciled"
  | "partially_reconciled"
  | "reconciliation_failed";

export interface AccountSuccessJourney {
  stage: AccountSuccessJourneyStage;
  signupCase: SignupCase | null;
  principalId: string | null;
  tenantId: string | null;
  workspaceId: string | null;
  organization: OrganizationBoundary | null;
  responsibility: AccountSuccessResponsibilityId | null;
  loginHostId: string | null;
  connections: DiscoveredConnection[];
  bindings: ConnectionBindingRecord[];
  sourceRecords: SourceRecord[];
  accounts: UnifiedAccount[];
  workId: string | null;
  proposalId: string | null;
  approvalId: string | null;
  execution: ExecutionStatus;
  continuity: { accountId: string; workId: string } | null;
  dataLoad: SignupDataLoad | null;
}

export type JourneyResult =
  | { ok: true; journey: AccountSuccessJourney }
  | { ok: false; journey: AccountSuccessJourney; reason: string };

export function createAccountSuccessJourney(): AccountSuccessJourney {
  return {
    stage: "signup",
    signupCase: null,
    principalId: null,
    tenantId: null,
    workspaceId: null,
    organization: null,
    responsibility: null,
    loginHostId: null,
    connections: [],
    bindings: [],
    sourceRecords: [],
    accounts: [],
    workId: null,
    proposalId: null,
    approvalId: null,
    execution: "none",
    continuity: null,
    dataLoad: null,
  };
}

export function organizationBoundary(input: Record<string, unknown>): OrganizationBoundary | null {
  const organization = {} as OrganizationBoundary;
  for (const field of ORGANIZATION_FIELDS) {
    const value = input[field];
    if (typeof value !== "string" || !value.trim()) return null;
    organization[field] = value.trim();
  }
  return organization;
}

export function executionMayProceedAsComplete(status: ExecutionStatus): boolean {
  return status === "reconciled";
}

function refuse(journey: AccountSuccessJourney, reason: string): JourneyResult {
  return { ok: false, journey, reason };
}

function hasSecret(value: object): boolean {
  return SECRET_FIELDS.some((field) => Object.prototype.hasOwnProperty.call(value, field));
}

function connection(journey: AccountSuccessJourney, provider: string): DiscoveredConnection | undefined {
  return journey.connections.find((item) => item.provider === provider);
}

function replaceConnection(
  journey: AccountSuccessJourney,
  provider: string,
  admission: ConnectionAdmission
): AccountSuccessJourney {
  return {
    ...journey,
    connections: journey.connections.map((item) =>
      item.provider === provider ? { ...item, admission } : item
    ),
  };
}

export function advanceAccountSuccessJourney(
  journey: AccountSuccessJourney,
  action: { type: string } & Record<string, unknown>,
  registeredHosts: ReadonlySet<string>
): JourneyResult {
  if (hasSecret(action)) return refuse(journey, "host_credential_stays_with_the_host");
  switch (action.type) {
    case "sign_up": {
      if (journey.stage !== "signup" || !SIGNUP_CASES.includes(action.signupCase as SignupCase)) {
        return refuse(journey, "signup_requires_one_access");
      }
      return {
        ok: true,
        journey: {
          ...journey,
          stage: "one_access",
          signupCase: action.signupCase as SignupCase,
          dataLoad: signupDataLoadPlan(new Date().toISOString()),
        },
      };
    }
    case "verify_identity": {
      if (journey.stage !== "one_access" || action.authority !== "one_access" || typeof action.principalId !== "string") {
        return refuse(journey, "signup_requires_one_access");
      }
      if (typeof action.hostId === "string" && !registeredHosts.has(action.hostId)) {
        return refuse(journey, "unknown_login_host");
      }
      return {
        ok: true,
        journey: {
          ...journey,
          stage: "tenant",
          principalId: action.principalId,
          loginHostId: typeof action.hostId === "string" ? action.hostId : null,
        },
      };
    }
    case "establish_tenant": {
      if (journey.stage !== "tenant" || typeof action.tenantId !== "string") return refuse(journey, "tenant_required");
      const organization = organizationBoundary(
        action.organization && typeof action.organization === "object" && !Array.isArray(action.organization)
          ? (action.organization as Record<string, unknown>)
          : {}
      );
      if (journey.signupCase === "new_customer" && !organization) return refuse(journey, "organization_boundary_only");
      return {
        ok: true,
        journey: { ...journey, stage: "workspace", tenantId: action.tenantId, organization },
      };
    }
    case "open_workspace": {
      if (journey.stage !== "workspace" || typeof action.workspaceId !== "string") {
        return refuse(journey, "workspace_required");
      }
      return { ok: true, journey: { ...journey, stage: "role", workspaceId: action.workspaceId } };
    }
    case "select_role": {
      const responsibility = accountSuccessResponsibility(action.responsibility);
      if (journey.stage !== "role" || !responsibility) return refuse(journey, "account_success_role_required");
      return {
        ok: true,
        journey: { ...journey, stage: "empty_workbench", responsibility: responsibility.id, accounts: [] },
      };
    }
    case "report_host_tools": {
      if (journey.stage !== "empty_workbench" && journey.stage !== "host_discovery") {
        return refuse(journey, "discovery_starts_from_the_workbench");
      }
      if (typeof action.hostId !== "string" || !registeredHosts.has(action.hostId)) {
        return refuse(journey, "unknown_login_host");
      }
      if (!Array.isArray(action.tools)) return refuse(journey, "discovery_requires_a_host_report");
      const reported: DiscoveredConnection[] = [];
      for (const tool of action.tools) {
        if (!tool || typeof tool !== "object" || Array.isArray(tool)) return refuse(journey, "discovery_requires_a_host_report");
        const row = tool as Record<string, unknown>;
        if (hasSecret(row) || typeof row.provider !== "string" || typeof row.providerAccount !== "string") {
          return refuse(journey, "host_credential_stays_with_the_host");
        }
        reported.push({
          provider: row.provider,
          hostId: action.hostId,
          providerAccount: row.providerAccount,
          ownership: "host",
          admission: "discovered",
          capabilities: [],
        });
      }
      return {
        ok: true,
        journey: {
          ...journey,
          stage: "host_discovery",
          connections: reported,
          bindings: [],
          sourceRecords: [],
          accounts: [],
        },
      };
    }
    case "start_direct_connection": {
      if (journey.stage !== "host_discovery" || typeof action.provider !== "string") {
        return refuse(journey, "direct_connection_uses_the_same_review");
      }
      return {
        ok: true,
        journey: {
          ...journey,
          connections: [
            ...journey.connections,
            {
              provider: action.provider,
              hostId: "spineworkspace-direct",
              providerAccount: "",
              ownership: "direct",
              admission: "discovered",
              capabilities: [],
            },
          ],
        },
      };
    }
    case "mark_admissible":
    case "consent":
    case "bind":
    case "activate": {
      const provider = typeof action.provider === "string" ? action.provider : "";
      const current = connection(journey, provider);
      const expected: Record<string, ConnectionAdmission> = {
        mark_admissible: "discovered",
        consent: "admissible",
        bind: "consented",
        activate: "bound",
      };
      const next: Record<string, ConnectionAdmission> = {
        mark_admissible: "admissible",
        consent: "consented",
        bind: "bound",
        activate: "active",
      };
      if (!current || current.admission !== expected[action.type]) return refuse(journey, "connection_review_is_ordered");
      let nextJourney = replaceConnection(journey, provider, next[action.type]);
      if (action.type === "consent") nextJourney = { ...nextJourney, stage: "consent" };
      if (action.type === "bind") {
        if (typeof action.bindingId !== "string" || !journey.principalId || !journey.tenantId || !journey.workspaceId) {
          return refuse(journey, "binding_requires_consent");
        }
        nextJourney = {
          ...nextJourney,
          stage: "connection_binding",
          bindings: [
            ...nextJourney.bindings,
            {
              id: action.bindingId,
              tenantId: journey.tenantId,
              workspaceId: journey.workspaceId,
              principalId: journey.principalId,
              hostId: current.hostId,
              provider: current.provider,
              providerAccount: current.providerAccount,
              scopes: [],
              consent: true,
              ownership: current.ownership,
            },
          ],
        };
      }
      if (action.type === "activate") nextJourney = { ...nextJourney, stage: "workspace_connections" };
      return { ok: true, journey: nextJourney };
    }
    case "project_capabilities": {
      if (journey.stage !== "workspace_connections" || !journey.connections.some((item) => item.admission === "active")) {
        return refuse(journey, "workspace_receives_the_projection");
      }
      return { ok: true, journey: { ...journey, stage: "capability_projection" } };
    }
    case "ingest": {
      if (journey.stage !== "capability_projection" || !Array.isArray(action.records) || action.records.length === 0) {
        return refuse(journey, "ingestion_keeps_source_records");
      }
      const sourceRecords: SourceRecord[] = [];
      for (const record of action.records) {
        if (!record || typeof record !== "object") return refuse(journey, "ingestion_keeps_source_records");
        const row = record as Record<string, unknown>;
        if (typeof row.source !== "string" || typeof row.externalId !== "string") {
          return refuse(journey, "ingestion_keeps_source_records");
        }
        sourceRecords.push({ source: row.source, externalId: row.externalId });
      }
      return { ok: true, journey: { ...journey, stage: "initial_ingestion", sourceRecords, accounts: [] } };
    }
    case "resolve_entities": {
      if (journey.stage !== "initial_ingestion" || journey.accounts.length > 0) {
        return refuse(journey, "source_records_are_not_accounts");
      }
      return { ok: true, journey: { ...journey, stage: "entity_resolution" } };
    }
    case "unify_accounts": {
      if (journey.stage !== "entity_resolution" || journey.sourceRecords.length === 0 || typeof action.accountId !== "string") {
        return refuse(journey, "one_canonical_account");
      }
      return {
        ok: true,
        journey: {
          ...journey,
          stage: "account_unification",
          accounts: [{ accountId: action.accountId, sources: journey.sourceRecords }],
        },
      };
    }
    case "assemble_context":
    case "project_account_success":
    case "open_portfolio":
    case "open_account":
    case "open_cross_domain":
    case "open_twin": {
      const order: Record<string, [AccountSuccessJourneyStage, AccountSuccessJourneyStage]> = {
        assemble_context: ["account_unification", "business_context"],
        project_account_success: ["business_context", "account_success_projection"],
        open_portfolio: ["account_success_projection", "account_portfolio"],
        open_account: ["account_portfolio", "account_360"],
        open_cross_domain: ["work", "cross_domain_context"],
        open_twin: ["cross_domain_context", "twin"],
      };
      const [from, to] = order[action.type];
      if (journey.stage !== from || journey.accounts.length !== 1) return refuse(journey, "projection_follows_one_account");
      return { ok: true, journey: { ...journey, stage: to } };
    }
    case "open_work": {
      if (journey.stage !== "account_360" || typeof action.workId !== "string" || journey.accounts.length !== 1) {
        return refuse(journey, "work_belongs_to_the_account");
      }
      return { ok: true, journey: { ...journey, stage: "work", workId: action.workId } };
    }
    case "propose": {
      if (journey.stage !== "twin" || typeof action.proposalId !== "string") return refuse(journey, "a_proposal_is_not_execution");
      return { ok: true, journey: { ...journey, stage: "proposal", proposalId: action.proposalId, execution: "none" } };
    }
    case "resolve_capability": {
      if (journey.stage !== "proposal" || !journey.bindings.some((binding) => binding.id === action.bindingId)) {
        return refuse(journey, "capability_uses_an_active_binding");
      }
      return { ok: true, journey: { ...journey, stage: "capability_resolution" } };
    }
    case "govern": {
      if (journey.stage !== "capability_resolution") return refuse(journey, "governance_precedes_execution");
      return { ok: true, journey: { ...journey, stage: "governance" } };
    }
    case "approve": {
      if (journey.stage !== "governance" || typeof action.approvalId !== "string") return refuse(journey, "approval_is_bound_to_the_plan");
      return { ok: true, journey: { ...journey, stage: "approval", approvalId: action.approvalId } };
    }
    case "dispatch": {
      if (journey.stage !== "approval" || !journey.approvalId) return refuse(journey, "hermes_requires_approval");
      return { ok: true, journey: { ...journey, stage: "hermes", execution: "dispatching" } };
    }
    case "acknowledge_provider": {
      if (journey.stage !== "hermes" || journey.execution !== "dispatching") return refuse(journey, "provider_acknowledgement_is_not_completion");
      return { ok: true, journey: { ...journey, stage: "provider", execution: "provider_acknowledged" } };
    }
    case "readback": {
      if (journey.stage !== "provider" || journey.execution !== "provider_acknowledged") {
        return refuse(journey, "readback_is_independent");
      }
      const execution: ExecutionStatus = action.matched === true
        ? "reconciled"
        : action.partial === true
          ? "partially_reconciled"
          : "reconciliation_failed";
      return { ok: true, journey: { ...journey, stage: "reconciliation", execution } };
    }
    case "promote": {
      if (journey.stage !== "reconciliation" || !executionMayProceedAsComplete(journey.execution)) {
        return refuse(journey, "only_reconciled_work_continues");
      }
      return { ok: true, journey: { ...journey, stage: "pipeline" } };
    }
    case "commit_spine": {
      if (journey.stage !== "pipeline") return refuse(journey, "spine_follows_reconciliation");
      return { ok: true, journey: { ...journey, stage: "spine" } };
    }
    case "refresh_projection": {
      if (journey.stage !== "spine" || !journey.accounts[0] || !journey.workId) {
        return refuse(journey, "continuity_needs_the_same_account_and_work");
      }
      return {
        ok: true,
        journey: {
          ...journey,
          stage: "projection_refresh",
          continuity: { accountId: journey.accounts[0].accountId, workId: journey.workId },
        },
      };
    }
    case "resume_next_session": {
      if (journey.stage !== "projection_refresh" || !journey.continuity) return refuse(journey, "continuity_restores_the_same_work");
      return { ok: true, journey: { ...journey, stage: "next_work" } };
    }
    default:
      return refuse(journey, "unknown_journey_action");
  }
}

export function technicalAccountProjection(journey: AccountSuccessJourney): {
  projectionId: "technical-account-success";
  accountId: string;
  workId: string;
} | null {
  if (!journey.accounts[0] || !journey.workId) return null;
  return {
    projectionId: "technical-account-success",
    accountId: journey.accounts[0].accountId,
    workId: journey.workId,
  };
}
