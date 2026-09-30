import type {
  ContextScope,
  ProjectionContext,
  ReturnState,
  SelectionContext,
} from "@spineworkspace/context-contracts";

export interface TrustedContextIdentity {
  tenantId: string;
  principalId: string;
  sessionId: string;
  workspaceId?: string;
  roles: string[];
  permissions: string[];
}

export interface AuthorizedContextFetchRequest {
  tenantId?: string;
  projection: Pick<ProjectionContext, "projectionId" | "viewId">;
  selection: Pick<SelectionContext, "entityId" | "entityType">;
  requestedScopes: ContextScope[];
  relationshipDepth: number;
  returnState: ReturnState;
}

const SCOPES = new Set<ContextScope>([
  "entity",
  "relationships",
  "knowledge",
  "memory",
  "evidence",
  "capabilities",
  "entity360",
  "ai_output",
]);

const ALLOWED_REQUEST_KEYS = new Set([
  "tenantId",
  "projection",
  "selection",
  "requestedScopes",
  "relationshipDepth",
  "returnState",
]);

const DIRECT_ACCESS_KEYS = new Set([
  "store",
  "storage",
  "database",
  "db",
  "sql",
  "cache",
  "vector",
  "vectorStore",
  "provider",
  "providerToken",
  "credentials",
]);

const IDENTITY_KEYS = new Set([
  "principal",
  "principalId",
  "roles",
  "role",
  "permissions",
  "sessionId",
]);

export class ContextRequestError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message = code
  ) {
    super(message);
    this.name = "ContextRequestError";
  }
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ContextRequestError("INVALID_REQUEST", 400, "Request body must be an object");
  }
  return value as Record<string, unknown>;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ContextRequestError("INVALID_REQUEST", 400, `${field} is required`);
  }
  return value;
}

export function validateTrustedContextIdentity(identity: TrustedContextIdentity): void {
  requiredString(identity.tenantId, "trusted tenantId");
  requiredString(identity.principalId, "trusted principalId");
  requiredString(identity.sessionId, "trusted sessionId");
  if (!Array.isArray(identity.roles) || !Array.isArray(identity.permissions)) {
    throw new ContextRequestError("INVALID_TRUSTED_IDENTITY", 401);
  }
}

export function parseAuthorizedContextFetchRequest(
  value: unknown,
  options: { rejectIdentityFields?: boolean } = {}
): AuthorizedContextFetchRequest {
  const input = record(value);
  const keys = Object.keys(input);

  if (keys.some((key) => DIRECT_ACCESS_KEYS.has(key))) {
    throw new ContextRequestError("DIRECT_STORE_ACCESS_REJECTED", 400);
  }
  if (options.rejectIdentityFields && keys.some((key) => IDENTITY_KEYS.has(key))) {
    throw new ContextRequestError("UNTRUSTED_IDENTITY_FIELDS", 400);
  }
  const unknown = keys.filter((key) => !ALLOWED_REQUEST_KEYS.has(key) && !IDENTITY_KEYS.has(key));
  if (unknown.length) {
    throw new ContextRequestError("INVALID_REQUEST", 400, `Unknown fields: ${unknown.join(", ")}`);
  }

  const projection = record(input.projection);
  const selection = record(input.selection);
  const returnState = record(input.returnState);
  const requestedScopes = input.requestedScopes;
  if (!Array.isArray(requestedScopes) || requestedScopes.length === 0) {
    throw new ContextRequestError("INVALID_REQUEST", 400, "requestedScopes is required");
  }
  if (
    requestedScopes.some((scope) => typeof scope !== "string" || !SCOPES.has(scope as ContextScope))
  ) {
    throw new ContextRequestError(
      "INVALID_REQUEST",
      400,
      "requestedScopes contains an invalid scope"
    );
  }

  const relationshipDepth = Number(input.relationshipDepth);
  if (!Number.isInteger(relationshipDepth) || relationshipDepth < 0 || relationshipDepth > 32) {
    throw new ContextRequestError(
      "INVALID_REQUEST",
      400,
      "relationshipDepth must be an integer from 0 to 32"
    );
  }

  return {
    tenantId: input.tenantId === undefined ? undefined : requiredString(input.tenantId, "tenantId"),
    projection: {
      projectionId: requiredString(projection.projectionId, "projection.projectionId"),
      ...(projection.viewId === undefined
        ? {}
        : { viewId: requiredString(projection.viewId, "projection.viewId") }),
    },
    selection: {
      entityId: requiredString(selection.entityId, "selection.entityId"),
      ...(selection.entityType === undefined
        ? {}
        : { entityType: requiredString(selection.entityType, "selection.entityType") }),
    },
    requestedScopes: [...new Set(requestedScopes as ContextScope[])],
    relationshipDepth,
    returnState: {
      ...(returnState as ReturnState),
      route: requiredString(returnState.route, "returnState.route"),
    },
  };
}
