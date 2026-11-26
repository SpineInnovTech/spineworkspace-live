import { object } from "./console-evidence";

const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length <= 500 && value.every(text);
const natural = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0;

export interface WorkspaceSchemaRecord {
  schemaId: string;
  tenantId: string;
  workspaceId: string;
  version: number;
  contentHash: string;
  status: "validated";
  schema: { entityTypes: string[]; domains: string[]; capabilities: string[] };
  validation: { valid: boolean; issues: string[] };
  appliedBy: string;
  createdAt: string;
}
export type WorkspaceSchemaEvidence =
  | { state: "absent" }
  | { state: "present"; record: WorkspaceSchemaRecord; label?: string };

/** A tenant's primary-workspace record must never be shown as another selected workspace. */
export function readWorkspaceSchema(
  value: unknown,
  scope: { tenantId: string; workspaceId: string }
): WorkspaceSchemaEvidence | null {
  const envelope = object(value);
  const labelText = envelope?.label;
  const label =
    typeof labelText === "string" && labelText.trim().length > 0 && labelText.length <= 160
      ? labelText.trim()
      : undefined;
  const record = object(envelope?.record);
  const schema = object(record?.schema);
  const validation = object(record?.validation);
  if (
    !record ||
    record.tenantId !== scope.tenantId ||
    record.workspaceId !== scope.workspaceId ||
    !text(record.schemaId) ||
    !natural(record.version) ||
    record.version < 1 ||
    record.status !== "validated" ||
    !text(record.contentHash) ||
    !/^[a-f0-9]{64}$/.test(record.contentHash) ||
    !text(record.appliedBy) ||
    !text(record.createdAt) ||
    !Number.isFinite(Date.parse(record.createdAt)) ||
    !schema ||
    !strings(schema.entityTypes) ||
    !strings(schema.domains) ||
    !strings(schema.capabilities) ||
    !validation ||
    validation.valid !== true ||
    !Array.isArray(validation.issues) ||
    !validation.issues.every((value) => typeof value === "string")
  )
    return null;
  return {
    state: "present",
    record: {
      schemaId: record.schemaId,
      tenantId: scope.tenantId,
      workspaceId: scope.workspaceId,
      version: record.version,
      contentHash: record.contentHash,
      status: "validated",
      schema: {
        entityTypes: schema.entityTypes,
        domains: schema.domains,
        capabilities: schema.capabilities,
      },
      validation: { valid: true, issues: validation.issues },
      appliedBy: record.appliedBy,
      createdAt: record.createdAt,
    },
    ...(label ? { label } : {}),
  };
}

export interface PublishedRoute {
  id: string;
  service: string;
  audience: string;
  method: string;
  path: string;
  summary: string;
  description: string | null;
  stability: string;
  authentication: string;
  tenantScoped: boolean;
  permissions: string[];
  approval: string | null;
  sideEffects: string;
  behavior: string;
  success: { status: number; schema: string };
  errors: { status: number; code: string }[];
  owner: string;
  readback: string;
  sdk: string | null;
}
export interface RouteCatalogue {
  contractVersion: string;
  totalOperationCount: number;
  operations: PublishedRoute[];
}

export type CompiledPolicyCatalogue =
  | { state: "unavailable"; availableLanes: string[] }
  | {
      state: "ready";
      lane: string;
      compilerVersion: string;
      effectiveConfigSha: string;
      envConfigSha: string;
      policies: { id: string; version?: string; owner?: string; capabilityRefs: string[] }[];
    };

/** Only published, client-safe route fields cross the Console boundary. */
export function readRouteCatalogue(value: unknown): RouteCatalogue | null {
  const body = object(value);
  if (
    !body ||
    !text(body.contractVersion) ||
    !natural(body.operationCount) ||
    !natural(body.totalOperationCount) ||
    !Array.isArray(body.operations) ||
    body.operations.length > 1000 ||
    body.operationCount !== body.operations.length ||
    body.totalOperationCount < body.operationCount
  )
    return null;
  const operations: PublishedRoute[] = [];
  const seen = new Set<string>();
  for (const item of body.operations) {
    const row = object(item);
    const access = object(row?.access);
    const behavior = object(row?.behavior);
    const response = object(row?.response);
    const success = object(response?.success);
    const evidence = object(row?.evidence);
    const sdk = object(row?.sdk);
    if (
      !row ||
      !text(row.operationId) ||
      seen.has(row.operationId) ||
      !text(row.serviceId) ||
      !text(row.audience) ||
      !text(row.method) ||
      !["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].includes(row.method) ||
      !text(row.path) ||
      !row.path.startsWith("/") ||
      !text(row.summary) ||
      !text(row.stability) ||
      !access ||
      !text(access.authentication) ||
      typeof access.tenantScoped !== "boolean" ||
      (access.permissions !== undefined && !strings(access.permissions)) ||
      !behavior ||
      !text(behavior.kind) ||
      !text(behavior.sideEffects) ||
      !success ||
      !natural(success.status) ||
      success.status < 100 ||
      (success.status > 399 && !(row.stability === "retired" && success.status === 410)) ||
      !text(success.schema) ||
      !Array.isArray(response?.errors) ||
      !evidence ||
      !text(evidence.owner) ||
      typeof evidence.readback !== "string"
    )
      return null;
    const errors: PublishedRoute["errors"] = [];
    for (const value of response.errors) {
      const error = object(value);
      if (
        !error ||
        !natural(error.status) ||
        error.status < 400 ||
        error.status > 599 ||
        !text(error.code)
      )
        return null;
      errors.push({ status: error.status, code: error.code });
    }
    seen.add(row.operationId);
    operations.push({
      id: row.operationId,
      service: row.serviceId,
      audience: row.audience,
      method: row.method,
      path: row.path,
      summary: row.summary,
      description: text(row.description) ? row.description : null,
      stability: row.stability,
      authentication: access.authentication,
      tenantScoped: access.tenantScoped,
      permissions: strings(access.permissions) ? access.permissions : [],
      approval: text(behavior.approval) ? behavior.approval : null,
      sideEffects: behavior.sideEffects,
      behavior: behavior.kind,
      success: { status: success.status, schema: success.schema },
      errors,
      owner: evidence.owner,
      readback: evidence.readback,
      sdk: sdk && text(sdk.namespace) && text(sdk.method) ? `${sdk.namespace}.${sdk.method}` : null,
    });
  }
  return {
    contractVersion: body.contractVersion,
    totalOperationCount: body.totalOperationCount,
    operations,
  };
}
