/**
 * Onboarding Schema API — creates tenant schema based on discovered hosts.
 *
 * POST /api/onboarding/schema
 *
 * Called during onboarding completion to register the tenant's schema
 * based on what hosts were discovered. This determines what data flows
 * into the tenant's Spine tables.
 *
 * The schema is derived from:
 *   - Discovered hosts (what tools are connected)
 *   - External accounts (what providers are available)
 *   - Capabilities (what operations are possible)
 *
 * Schema creation is best-effort — failure doesn't block onboarding.
 */

import { NextRequest, NextResponse } from "next/server";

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
    domains.add("bizops");
  }
  if (entityTypes.includes("document")) {
    domains.add("knowledge-management");
  }
  if (entityTypes.includes("signal") || entityTypes.includes("proposal")) {
    domains.add("operations");
  }
  if (entityTypes.includes("commit") || entityTypes.includes("pull_request")) {
    domains.add("product-engineering");
  }

  // Always include these
  domains.add("personal");
  domains.add("operations");

  return [...domains].sort();
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SchemaRequest;

    // Derive schema from discovered environment
    const entityTypes = deriveEntityTypes(body.hosts, body.capabilities);
    const domains = deriveDomains(entityTypes);

    // Build the tenant schema configuration
    const tenantSchema = {
      version: 1,
      derivedAt: new Date().toISOString(),
      hosts: body.hosts.map((h) => ({
        id: h.id,
        kind: h.kind,
        capabilities: h.mcpServers > 0 ? ["mcp"] : [],
      })),
      externalAccounts: body.externalAccounts.map((a) => ({
        provider: a.provider,
        account: a.account,
        bindingHosts: a.hosts,
      })),
      entityTypes,
      domains,
      capabilities: body.capabilities,
    };

    // In production, this would call the schema-ai service:
    //   POST schema-ai/schema/register { tenantId, entityTypes, domains }
    //   POST schema-ai/schema/adapt { tenantId, context }
    //
    // For now, return the derived schema. The actual registration happens
    // when the Loader processes the first data from connected hosts.

    return NextResponse.json({
      ok: true,
      schema: tenantSchema,
      message: `Schema derived for ${body.hosts.length} hosts, ${entityTypes.length} entity types, ${domains.length} domains`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Schema derivation failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
