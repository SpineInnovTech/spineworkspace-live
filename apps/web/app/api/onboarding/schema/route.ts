/**
 * Onboarding Spine schema application (ADR-2026-11-02-01).
 *
 *   POST /api/onboarding/schema → derive from discovered sources, then apply via Gateway
 *   GET  /api/onboarding/schema → current validated schema for the session's workspace
 *
 * The schema is persisted, validated and versioned by schema-ai behind the
 * Gateway. Failure is surfaced, never reported as success.
 */

import { NextRequest, NextResponse } from "next/server";
import { gatewayFetchJson, requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";

export const runtime = "nodejs";

interface SchemaRequest {
  hosts: Array<{
    id: string;
    kind: string;
    mcpServers: number;
    skills: number;
  }>;
  externalAccounts: Array<{
    provider: string;
    account: string;
    hosts: string[];
  }>;
  capabilities: string[];
}

/**
 * Derive entity types from discovered hosts and capabilities.
 * This maps host capabilities to the Spine entity types they can contribute.
 */
function deriveEntityTypes(
  hosts: SchemaRequest["hosts"],
  capabilities: string[]
): string[] {
  const entityTypes = new Set<string>();

  // Base entity types every tenant gets
  entityTypes.add("account");
  entityTypes.add("contact");
  entityTypes.add("work_item");
  entityTypes.add("document");

  // Map capabilities to entity types
  if (capabilities.includes("mcp")) {
    entityTypes.add("tool");
    entityTypes.add("integration");
  }
  if (capabilities.includes("skills")) {
    entityTypes.add("skill");
    entityTypes.add("workflow");
  }
  if (capabilities.includes("ai-agent")) {
    entityTypes.add("task");
    entityTypes.add("proposal");
    entityTypes.add("decision");
  }
  if (capabilities.includes("cli")) {
    entityTypes.add("commit");
    entityTypes.add("pull_request");
    entityTypes.add("issue");
  }

  // Map host types to domain entity types
  const hostKinds = new Set(hosts.map((h) => h.kind));
  if (hostKinds.has("ai-agent")) {
    entityTypes.add("signal");
    entityTypes.add("evidence");
    entityTypes.add("memory_candidate");
  }

  return [...entityTypes].sort();
}

/**
 * Derive domain keys from entity types.
 */
function deriveDomains(entityTypes: string[]): string[] {
  const domains = new Set<string>();

  if (entityTypes.includes("account") || entityTypes.includes("contact")) {
    domains.add("account-success");
  }
  if (entityTypes.includes("work_item") || entityTypes.includes("task")) {
    domains.add("businessops");
  }
  if (entityTypes.includes("document")) {
    domains.add("content");
  }
  if (entityTypes.includes("commit") || entityTypes.includes("pull_request")) {
    domains.add("productengineering");
  }

  // Keys match the role subdomains (<key>.spineworkspace.com).
  domains.add("personal");
  domains.add("ops");

  return [...domains].sort();
}

interface AppliedSchemaRecord {
  schemaId: string;
  version: number;
  status: "validated";
  contentHash: string;
  schema: { entityTypes: string[]; domains: string[]; capabilities: string[] };
  validation: { valid: boolean; issues: string[] };
  createdAt: string;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

export async function GET(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok || !auth.bearer) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status ?? 401 });
  }
  const result = await gatewayFetchJson<{ record: AppliedSchemaRecord }>(
    auth.bearer,
    auth.tenantId,
    "/api/v1/onboarding/schema",
    { method: "GET", cache: "no-store" }
  );
  if (!result.ok || !result.data?.record) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, record: result.data.record });
}

export async function POST(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok || !auth.bearer) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status ?? 401 });
  }

  const body = (await request.json().catch(() => null)) as Partial<SchemaRequest> | null;
  const hosts = Array.isArray(body?.hosts) ? body.hosts : [];
  const capabilities = asStringArray(body?.capabilities);
  const entityTypes = deriveEntityTypes(hosts, capabilities);
  const domains = deriveDomains(entityTypes);

  // Tenant and workspace are resolved by the Gateway from the session, never from this body.
  const result = await gatewayFetchJson<{
    idempotent?: boolean;
    record?: AppliedSchemaRecord;
    validation?: { valid: boolean; issues: string[] };
  }>(auth.bearer, auth.tenantId, "/api/v1/onboarding/schema", {
    method: "POST",
    body: JSON.stringify({ schema: { entityTypes, domains, capabilities } }),
  });

  if (!result.ok || !result.data?.record) {
    return NextResponse.json(
      { ok: false, error: result.error ?? "schema_not_applied", proposed: { entityTypes, domains, capabilities } },
      { status: result.ok ? 502 : result.status }
    );
  }
  return NextResponse.json({
    ok: true,
    idempotent: result.data.idempotent === true,
    record: result.data.record,
  });
}
