import "server-only";

import type { EvidenceAnchor } from "@spineworkspace/cloudflare-adapters";
import { asRecord, gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential, type RequestActor } from "@/lib/server/session";
import type {
  TwinContextRecordOption,
  TwinContextRecordRef,
  TwinContextSummary,
  TwinContextViewOption,
} from "@/lib/twin/context-record";

export const SPINE_CONTEXT_ANCHOR_ID = "spine-context";
const MAX_RECORDS = 20;
const MAX_ASSEMBLY_AGE_MS = 120_000;
const CLOCK_SKEW_MS = 30_000;
const PROJECTION_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const VIEW_PATH = /^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/;
const RECORD_TYPE = /^[a-z][a-z0-9_-]{0,63}$/;
const CONTROL = /\p{Cc}/u;
const LIFECYCLE = /^[a-z][a-z0-9_-]{0,31}$/i;
const FRESHNESS = new Set(["live", "recent", "stale", "historical"]);

export class TwinContextError extends Error {
  constructor(readonly status: 400 | 401 | 403 | 404 | 502 | 503, message: string) {
    super(message);
  }
}

function unavailableSelection() {
  return new TwinContextError(404, "The business record is unavailable in the current view. Choose a record again.");
}

function scopedActor(actor: RequestActor): actor is RequestActor & { workspaceId: string } {
  return actor.via === "session" && actor.profile !== "guest" && Boolean(actor.workspaceId);
}

function isProjection(value: unknown): value is string {
  return typeof value === "string" && PROJECTION_ID.test(value);
}

function isView(value: unknown): value is string {
  return typeof value === "string" && value.length <= 120 && VIEW_PATH.test(value);
}

function isEntityId(value: unknown): value is string {
  return typeof value === "string" && value.length <= 240 && value.trim() === value && Boolean(value) && !CONTROL.test(value);
}

function isEntityType(value: unknown): value is string {
  return typeof value === "string" && RECORD_TYPE.test(value);
}

export function parseTwinContextRecordRef(value: unknown): TwinContextRecordRef | null {
  const reference = asRecord(value);
  if (!reference || Object.keys(reference).length !== 4) return null;
  const { projection, view, id, type } = reference;
  return isProjection(projection) && isView(view) && isEntityId(id) && isEntityType(type)
    ? { projection, view, id, type }
    : null;
}

async function gatewayReader(request: Request, actor: RequestActor) {
  if (!scopedActor(actor)) {
    throw new TwinContextError(403, "A current workspace session is required to use business records.");
  }
  const base = gatewayBase() ?? process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) throw new TwinContextError(503, "The business context service is unavailable here.");

  const cookieCredential = await getGatewaySessionCredential();
  const authorization = cookieCredential ? `Bearer ${cookieCredential}` : request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    throw new TwinContextError(401, "Sign in again to use business records.");
  }

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(12_000)]);
  return async (path: string, body?: object) => {
    let response: Response;
    try {
      response = await fetch(`${base}${path}`, {
        method: body ? "POST" : "GET",
        headers: {
          accept: "application/json",
          authorization,
          "x-tenant-id": actor.tenantId,
          ...(body ? { "content-type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        cache: "no-store",
        redirect: "error",
        signal,
      });
    } catch {
      throw new TwinContextError(503, "The business context service could not be reached.");
    }
    if (response.status === 401 || response.status === 403) {
      throw new TwinContextError(403, "Your current workspace session does not allow this context.");
    }
    if (response.status === 404 || response.status === 409) throw unavailableSelection();
    if (!response.ok) throw new TwinContextError(503, "The business context service is unavailable.");
    const data = asRecord(await response.json().catch(() => null));
    if (!data) throw new TwinContextError(502, "The business context service returned an invalid response.");
    return data;
  };
}

type ReadGateway = Awaited<ReturnType<typeof gatewayReader>>;

async function readDomains(read: ReadGateway, actor: RequestActor) {
  const identity = await read("/api/v1/auth/me");
  if (identity.tenant_id !== actor.tenantId || asRecord(identity.tenant)?.id !== actor.tenantId ||
      asRecord(identity.user)?.id !== actor.userId || !Array.isArray(identity.allowed_domains)) {
    throw new TwinContextError(403, "The domain list could not be matched to your current session.");
  }
  return [...new Set(identity.allowed_domains.filter(isProjection))].sort();
}

function parseView(value: unknown): TwinContextViewOption | null {
  const view = asRecord(value);
  if (!view) return null;
  const path = typeof view.path === "string" ? view.path.replace(/^\/+|\/+$/g, "") : "";
  if (typeof view.id !== "string" || !view.id || view.id.length > 120 ||
      !isView(path) || !isEntityType(view.entity)) return null;
  return {
    id: view.id,
    path,
    type: view.entity,
    label: typeof view.label === "string" && view.label.trim() ? view.label.trim().slice(0, 160) : path,
  };
}

function profileScopeMatches(profile: Record<string, unknown> | null, actor: RequestActor, projection: string) {
  const dimensions = asRecord(profile?.dimensions);
  return profile?.status === "configured" && profile.projectionId === projection &&
    dimensions?.tenantId === actor.tenantId && dimensions.workspaceId === actor.workspaceId &&
    dimensions.principalId === actor.userId;
}

async function readProfile(read: ReadGateway, actor: RequestActor, projection: string, path?: string) {
  const query = new URLSearchParams({ projection, ...(path ? { view: path } : {}) });
  const payload = await read(`/api/v1/projections/profile?${query}`);
  const profile = asRecord(payload.profile);
  if (!profile || !profileScopeMatches(profile, actor, projection)) throw unavailableSelection();

  const selected = parseView(profile.selectedView);
  if (path && selected?.path !== path) throw unavailableSelection();
  const navigation = asRecord(profile.navigation);
  const available = Array.isArray(navigation?.work) ? navigation.work : [];
  const views = new Map<string, TwinContextViewOption>();
  for (const value of [...available, profile.selectedView]) {
    const view = parseView(value);
    if (view) views.set(view.path, view);
  }
  return { selected, views: [...views.values()] };
}

function matchesMarker(metadata: Record<string, unknown>, keys: string[], expected: string) {
  const declared = keys.filter((key) => Object.hasOwn(metadata, key));
  return declared.length > 0 && declared.every((key) => metadata[key] === expected);
}

const WORKSPACE_MARKERS = ["workspaceId", "workspace_id"];
const OWNER_MARKERS = ["ownerUserId", "owner_user_id"];

async function readRecords(read: ReadGateway, actor: RequestActor, projection: string, view: TwinContextViewOption) {
  const query = new URLSearchParams({ projection, view: view.path });
  const payload = await read(`/api/v1/projections/compose/${encodeURIComponent(projection)}?${query}`);
  const workbench = asRecord(payload.workbench);
  const profile = asRecord(workbench?.profile);
  const composedView = parseView(profile?.selectedView);
  const sourceTenants = asRecord(payload.metadata)?.source_tenants;
  const entities = asRecord(workbench?.entities);

  if (!scopedActor(actor) || !entities || workbench?.tenant_id !== actor.tenantId ||
      workbench.workspace_id !== actor.workspaceId || workbench.projection_id !== projection ||
      !profileScopeMatches(profile, actor, projection) || composedView?.id !== view.id ||
      composedView.path !== view.path || composedView.type !== view.type ||
      !Array.isArray(sourceTenants) || sourceTenants.length === 0 ||
      sourceTenants.some((tenant) => tenant !== actor.tenantId)) {
    throw new TwinContextError(403, "The record view could not be matched to your current workspace.");
  }

  const records = new Map<string, TwinContextRecordOption>();
  for (const group of Object.values(entities)) {
    if (!Array.isArray(group)) continue;
    for (const value of group) {
      const row = asRecord(value);
      const metadata = asRecord(row?.metadata);
      if (!row || !metadata || !isEntityId(row.id) || row.tenant_id !== actor.tenantId ||
          row.entity_type !== view.type || !matchesMarker(metadata, WORKSPACE_MARKERS, actor.workspaceId) ||
          !matchesMarker(metadata, OWNER_MARKERS, actor.userId)) continue;
      const label = typeof row.name === "string" && row.name.trim() ? row.name.trim().slice(0, 160) : row.id;
      records.set(row.id, { id: row.id, type: view.type, label });
      if (records.size === MAX_RECORDS) return [...records.values()];
    }
  }
  return [...records.values()];
}

export async function listTwinContextOptions(request: Request, actor: RequestActor) {
  const search = new URL(request.url).searchParams;
  const projection = search.get("projection");
  const view = search.get("view");
  if (search.getAll("projection").length > 1 || search.getAll("view").length > 1 ||
      (projection !== null && !isProjection(projection)) || (view !== null && (!projection || !isView(view)))) {
    throw new TwinContextError(400, "Choose a valid domain and view.");
  }
  const read = await gatewayReader(request, actor);
  const domains = await readDomains(read, actor);
  if (!projection) return { domains };
  if (!domains.includes(projection)) throw unavailableSelection();

  const profile = await readProfile(read, actor, projection, view ?? undefined);
  if (!view) return { views: profile.views };
  if (!profile.selected) throw unavailableSelection();
  return { records: await readRecords(read, actor, projection, profile.selected) };
}

function timestamp(value: unknown): number {
  return typeof value === "string" ? Date.parse(value) : Number.NaN;
}

function anchorFields(selection: Record<string, unknown>, attributes: Record<string, unknown>) {
  const fields: Record<string, string | number> = {};
  const state = selection.lifecycleState;
  if (typeof state === "string" && LIFECYCLE.test(state)) fields.lifecycleState = state;
  for (const key of ["healthScore", "annualValue", "amount", "employeeCount", "priorityRank"]) {
    const value = attributes[key];
    if (typeof value === "number" && Number.isFinite(value)) fields[key] = value;
  }
  for (const key of ["renewalDate", "dueDate"]) {
    const value = attributes[key];
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)) fields[key] = value;
  }
  return fields;
}

export async function readTwinBusinessContext(
  request: Request,
  actor: RequestActor,
  reference: TwinContextRecordRef,
): Promise<{ anchor: EvidenceAnchor; summary: TwinContextSummary }> {
  const read = await gatewayReader(request, actor);
  const domains = await readDomains(read, actor);
  if (!domains.includes(reference.projection)) throw unavailableSelection();
  const { selected } = await readProfile(read, actor, reference.projection, reference.view);
  if (!selected || selected.type !== reference.type) throw unavailableSelection();
  const candidates = await readRecords(read, actor, reference.projection, selected);
  if (!candidates.some((record) => record.id === reference.id)) throw unavailableSelection();

  const bundle = await read("/api/v1/context:fetch", {
    projection: { projectionId: reference.projection, viewId: selected.id },
    selection: { entityId: reference.id, entityType: reference.type },
    requestedScopes: ["entity"],
    relationshipDepth: 0,
    purpose: "twin_objective",
    returnState: { route: "/intelligence/twin", projectionId: reference.projection, selectionId: reference.id },
  });

  const principal = asRecord(bundle.principal);
  const projection = asRecord(bundle.projection);
  const selection = asRecord(bundle.selection);
  const anchor = asRecord(asRecord(bundle.entityContext)?.anchor);
  const fields = asRecord(selection?.fields);
  const attributes = asRecord(fields?.attributes);
  if (typeof bundle.contextId !== "string" || !bundle.contextId || bundle.tenantId !== actor.tenantId ||
      principal?.principalId !== actor.userId || principal.workspaceId !== actor.workspaceId ||
      projection?.projectionId !== reference.projection || projection.viewId !== selected.id ||
      selection?.entityId !== reference.id || selection.entityType !== reference.type ||
      anchor?.canonicalId !== reference.id || anchor.canonicalType !== reference.type ||
      !fields || !attributes || !matchesMarker(attributes, OWNER_MARKERS, actor.userId)) {
    throw unavailableSelection();
  }

  const now = Date.now();
  const assembledAt = timestamp(asRecord(bundle.receipt)?.assembledAt);
  const expiresAt = timestamp(bundle.expiresAt);
  const freshnessSources = asRecord(bundle.freshness)?.sources;
  const source = Array.isArray(freshnessSources)
    ? freshnessSources.map(asRecord).find((item) => item?.sourceRef === `spine:${reference.id}`)
    : undefined;
  const observedAt = timestamp(source?.observedAt);
  const freshness = source?.status;
  if (!Number.isFinite(assembledAt) || assembledAt < now - MAX_ASSEMBLY_AGE_MS || assembledAt > now + CLOCK_SKEW_MS ||
      !Number.isFinite(expiresAt) || expiresAt <= now || expiresAt <= assembledAt ||
      !Number.isFinite(observedAt) || observedAt > assembledAt + CLOCK_SKEW_MS ||
      typeof freshness !== "string" || !FRESHNESS.has(freshness)) {
    throw new TwinContextError(503, "The selected record did not return current context evidence. Try again.");
  }

  const projected = anchorFields(fields, attributes);
  if (Object.keys(projected).length === 0) {
    throw new TwinContextError(404, "This view returned no supported fields for the selected business record.");
  }
  const observed = new Date(observedAt).toISOString();
  return {
    anchor: {
      id: SPINE_CONTEXT_ANCHOR_ID,
      label: "Authorized business record",
      text: JSON.stringify({ type: reference.type, sourceFreshness: freshness, ...projected }),
      source: "spine-context-fetch",
      observedAt: observed,
    },
    summary: {
      label: typeof fields.displayLabel === "string" && fields.displayLabel.trim()
        ? fields.displayLabel.trim().slice(0, 160) : "Selected business record",
      observedAt: observed,
      assembledAt: new Date(assembledAt).toISOString(),
      freshness: freshness as TwinContextSummary["freshness"],
    },
  };
}
