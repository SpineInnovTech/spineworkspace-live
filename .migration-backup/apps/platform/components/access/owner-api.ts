import "server-only";

import { denied, errorState, ok, unbound, type OperationalState } from "@spineworkspace/design-system/primitives";
import { notFound } from "next/navigation";
import { asRecord, gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential } from "@/lib/server/session";
import { getViewer, type Viewer } from "@/lib/server/viewer";

const TENANCY = "/api/v1/tenants/v1";

export async function getAdministrationViewer() {
  const viewer = await getViewer();
  if (viewer && viewer.profile !== "admin") notFound();
  return viewer;
}

function origin() {
  return gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
}

async function read<T>(
  viewer: Viewer,
  name: string,
  path: string,
  parse: (data: Record<string, unknown>) => T | null,
): Promise<OperationalState<T>> {
  const source = { name, contract: `GET ${path.split("?")[0]}` };
  const base = origin();
  if (!base) return unbound(name, "Configure the Gateway ingress for this environment.");
  try {
    const credential = await getGatewaySessionCredential();
    if (!credential) return denied(source, "a current verified session");
    const response = await fetch(`${base}${path}`, {
      headers: {
        accept: "application/json",
        authorization: `Bearer ${credential}`,
        "x-tenant-id": viewer.tenantId,
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(8_000),
    });
    if (response.status === 401 || response.status === 403) {
      return denied(source, "a current session with access to this record");
    }
    if (!response.ok) return errorState(source, name, `The owner returned HTTP ${response.status}.`);
    const body = asRecord(await response.json());
    const data = body && parse(body);
    if (data === null) return errorState(source, name, "The owner returned an unexpected response.");
    return ok(data, { ...source, verifiedAt: new Date().toISOString() });
  } catch {
    return errorState(source, name, "The owner could not be reached or returned invalid data.");
  }
}

function string(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

function list<T>(value: unknown, parse: (record: Record<string, unknown>) => T | null): T[] | null {
  if (!Array.isArray(value)) return null;
  const result: T[] = [];
  for (const entry of value) {
    const record = asRecord(entry);
    const item = record && parse(record);
    if (item === null) return null;
    result.push(item);
  }
  return result;
}

function tenantPath(viewer: Viewer, suffix: string) {
  return `${TENANCY}/tenants/${encodeURIComponent(viewer.tenantId)}${suffix}`;
}

export function readIdentity(viewer: Viewer) {
  return read(viewer, "Gateway · One Access", "/api/v1/auth/me", (data) => {
    const user = asRecord(data.user);
    const tenant = asRecord(data.tenant);
    if (data.tenant_id !== viewer.tenantId || tenant?.id !== viewer.tenantId || user?.id !== viewer.userId) return null;
    return {
      name: string(user.name),
      email: string(user.email),
      role: string(user.role),
      organization: string(tenant.name),
      organizationSlug: string(tenant.slug),
      plan: string(tenant.plan),
      allowedDomains: stringArray(data.allowed_domains),
    };
  });
}

function stringArray(value: unknown): string[] | null {
  return Array.isArray(value) && value.every((entry): entry is string => typeof entry === "string") ? value : null;
}

export function readMemberships(viewer: Viewer) {
  const path = `${TENANCY}/memberships?tenant_id=${encodeURIComponent(viewer.tenantId)}`;
  return read(viewer, "Tenancy · Memberships", path, (data) => {
    if (data.principalId !== viewer.userId || data.tenantId !== viewer.tenantId) return null;
    const memberships = list(data.memberships, (row) => {
      const tenantId = string(row.tenantId);
      const role = string(row.role);
      return tenantId && role && row.status === "active" ? { tenantId, role } : null;
    });
    if (!memberships?.some((membership) => membership.tenantId === viewer.tenantId)) return null;
    const expires = data.credentialExpiresAt;
    return {
      memberships,
      expiresAt: typeof expires === "number" && expires > 0 && expires < 8.64e12 ? new Date(expires * 1_000).toISOString() : null,
      policyVersion: string(data.policyVersion),
    };
  });
}

export function readConsent(viewer: Viewer) {
  return read(viewer, "Tenancy · Host consent", `${TENANCY}/consent`, (data) => list(data.records, (row) => {
    const id = string(row.id);
    const clientId = string(row.clientId);
    const decision = string(row.decision);
    const scopes = stringArray(row.scopes);
    if (row.tenantId !== viewer.tenantId || row.principalId !== viewer.userId || !id || !clientId || !decision || scopes === null || typeof row.effective !== "boolean") return null;
    return { id, clientId, decision, scopes, effective: row.effective, host: string(row.host), createdAt: string(row.createdAt), expiresAt: string(row.expiresAt) };
  }));
}

export function readWorkspaces(viewer: Viewer) {
  return read(viewer, "Tenancy · Workspaces", tenantPath(viewer, "/workspaces"), (data) => list(data.workspaces, (row) => {
    const id = string(row.id);
    const name = string(row.name);
    if (row.tenant_id !== viewer.tenantId || !id || !name) return null;
    return { id, name, type: string(row.type) };
  }));
}

export function readMembers(viewer: Viewer) {
  return read(viewer, "Tenancy · Members", tenantPath(viewer, "/users"), (data) => list(data.users, (row) => {
    const id = string(row.id);
    const email = string(row.email);
    const role = string(row.role);
    const status = string(row.status);
    if (row.tenant_id !== viewer.tenantId || !id || !email || !role || !status) return null;
    const expiresAt = status === "invited" ? string(asRecord(row.metadata)?.invitation_expires_at) : null;
    return { id, email, role, status, name: string(row.name), expiresAt };
  }));
}

export function readFederation(viewer: Viewer) {
  return read(viewer, "Tenancy · Federation", tenantPath(viewer, "/sso"), (data) => {
    const sso = asRecord(data.sso);
    if (typeof sso?.enabled !== "boolean") return null;
    return {
      enabled: sso.enabled,
      enforce: typeof sso.enforce === "boolean" ? sso.enforce : null,
      provider: string(sso.provider),
      domain: string(sso.domain),
    };
  });
}

export function readEntitlements(viewer: Viewer) {
  return read(viewer, "Billing · Entitlements", `/api/v1/billing/entitlements/${encodeURIComponent(viewer.tenantId)}`, (data) => {
    const entitlements = asRecord(data.entitlements);
    const plan = string(entitlements?.planName) ?? string(entitlements?.plan);
    const limits = asRecord(entitlements?.limits);
    const usage = asRecord(entitlements?.usage);
    const features = stringArray(entitlements?.features);
    if (!plan || !limits || !usage || !features) return null;
    const numericEntries = (record: Record<string, unknown>) =>
      Object.entries(record).filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]));
    return { plan, limits: numericEntries(limits), usage: numericEntries(usage), features };
  });
}

export function readUsage(viewer: Viewer) {
  return read(viewer, "Billing · Usage", `/api/v1/billing/usage/${encodeURIComponent(viewer.tenantId)}`, (data) =>
    list(data.usage, (row) => {
      const metric = string(row.metric_key);
      const total = typeof row.total === "number" && Number.isFinite(row.total) ? row.total : null;
      const count = typeof row.count === "number" && Number.isFinite(row.count) ? row.count : null;
      return metric && total !== null && count !== null ? { metric, total, count } : null;
    })
  );
}

export function readInvoices(viewer: Viewer) {
  return read(viewer, "Billing · Invoices", `/api/v1/billing/invoices/${encodeURIComponent(viewer.tenantId)}?limit=20`, (data) =>
    list(data.invoices, (row) => {
      const id = string(row.id);
      if (!id) return null;
      const amount =
        typeof row.amount_due === "number" && Number.isFinite(row.amount_due)
          ? row.amount_due
          : typeof row.amount === "number" && Number.isFinite(row.amount)
            ? row.amount
            : null;
      return {
        id,
        status: string(row.status),
        amount,
        currency: string(row.currency),
        createdAt: string(row.created_at),
      };
    })
  );
}
