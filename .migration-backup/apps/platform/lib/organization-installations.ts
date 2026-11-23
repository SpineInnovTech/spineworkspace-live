import {
  ORGANIZATION_INSTALLATION_PROVIDERS,
  type OrganizationInstallationProviderKey,
  type OrganizationInstallationRunStatus,
  type OrganizationInstallationSource,
} from "@spineworkspace/contracts";

/** Console route that forwards to the Gateway's organization-installation owner. */
export const ORGANIZATION_INSTALLATIONS_ROUTE = "/api/v1/integration-manager/organization-installations";

export const INSTALLATION_ACTIONS = ["disable", "enable", "sync"] as const;
export type InstallationAction = (typeof INSTALLATION_ACTIONS)[number];

/**
 * What the Console shows about one workspace installation. Broker references
 * and actor identities stay server-side; the viewer learns only whether they
 * bound it themselves.
 */
export interface ConsoleOrganizationInstallation {
  id: string;
  providerKey: OrganizationInstallationProviderKey;
  source: OrganizationInstallationSource;
  installationId: string;
  accountLogin: string | null;
  enabled: boolean;
  version: number;
  syncRequestedAt: string | null;
  lastRun: {
    status: OrganizationInstallationRunStatus;
    at: string | null;
    completedAt: string | null;
    error: string | null;
  };
  boundByViewer: boolean;
  createdAt: string;
  updatedAt: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const INSTALLATION_ID = /^[1-9][0-9]{0,19}$/;
const ACCOUNT_LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,98}[A-Za-z0-9])?$/;
const ERROR_CODE = /^[a-z0-9_]{1,80}$/;
const SOURCES = new Set<OrganizationInstallationSource>(["operator_installation", "installation_flow"]);
const RUN_STATUSES = new Set<OrganizationInstallationRunStatus>(["never_run", "running", "completed", "yielded", "failed"]);

export function isInstallationId(value: string): boolean {
  return UUID.test(value);
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_installation");
  return value as Record<string, unknown>;
}

function timestamp(value: unknown, nullable: true): string | null;
function timestamp(value: unknown, nullable: false): string;
function timestamp(value: unknown, nullable: boolean): string | null {
  if (value === null && nullable) return null;
  if (typeof value !== "string" || value.length > 40 || Number.isNaN(Date.parse(value))) throw new Error("invalid_installation");
  return value;
}

/** Validates one Gateway installation and keeps only the fields the Console may show. */
export function projectInstallation(value: unknown, viewerId: string): ConsoleOrganizationInstallation {
  const row = record(value);
  const lastRun = record(row.lastRun);
  if (typeof row.id !== "string" || !UUID.test(row.id) ||
      typeof row.providerKey !== "string" || !Object.hasOwn(ORGANIZATION_INSTALLATION_PROVIDERS, row.providerKey) ||
      typeof row.source !== "string" || !SOURCES.has(row.source as OrganizationInstallationSource) ||
      typeof row.installationId !== "string" || !INSTALLATION_ID.test(row.installationId) ||
      !(row.accountLogin === null || (typeof row.accountLogin === "string" && ACCOUNT_LOGIN.test(row.accountLogin))) ||
      typeof row.enabled !== "boolean" ||
      typeof row.version !== "number" || !Number.isInteger(row.version) || row.version < 1 ||
      typeof row.boundByActorId !== "string" ||
      typeof lastRun.status !== "string" || !RUN_STATUSES.has(lastRun.status as OrganizationInstallationRunStatus) ||
      !(lastRun.error === null || (typeof lastRun.error === "string" && ERROR_CODE.test(lastRun.error)))) {
    throw new Error("invalid_installation");
  }
  return {
    id: row.id,
    providerKey: row.providerKey as OrganizationInstallationProviderKey,
    source: row.source as OrganizationInstallationSource,
    installationId: row.installationId,
    accountLogin: row.accountLogin as string | null,
    enabled: row.enabled,
    version: row.version,
    syncRequestedAt: timestamp(row.syncRequestedAt, true),
    lastRun: {
      status: lastRun.status as OrganizationInstallationRunStatus,
      at: timestamp(lastRun.at, true),
      completedAt: timestamp(lastRun.completedAt, true),
      error: lastRun.error as string | null,
    },
    boundByViewer: row.boundByActorId === viewerId,
    createdAt: timestamp(row.createdAt, false),
    updatedAt: timestamp(row.updatedAt, false),
  };
}

/** Plain-language outcomes for the Gateway's refusal codes. */
export const INSTALLATION_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  installation_unconfigured: "GitHub organization access is not configured in this environment yet.",
  installation_flow_required: "Installing the GitHub App on your own organization is not available yet.",
  organization_installation_admin_required: "Only workspace owners and admins can change organization installations.",
  workspace_installation_conflict: "This workspace already uses a different GitHub installation.",
  installation_already_bound: "This GitHub installation is already bound to another workspace.",
  installation_disabled: "Resume the installation before requesting a sync.",
  integration_workspace_changed: "Your workspace changed. Refresh before continuing.",
  not_found: "That installation no longer exists. Refresh to see the current state.",
  organization_installations_unavailable: "Organization installations are unavailable right now.",
  product_session_required: "Sign in again to continue.",
  human_session_required: "A signed-in person is required for this action.",
};
