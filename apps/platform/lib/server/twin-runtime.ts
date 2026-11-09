import "server-only";

import {
  buildRouteInventory,
  InMemoryRunLedger,
  loadModelsDevCatalog,
  PostgresRunLedger,
  runIntelligence,
  type EvidenceAnchor,
  type IntelligenceActor,
  type IntelligenceRunRecord,
  type ModelRoute,
  type ResolvedModelCredential,
  type RouteLoadResult,
  type RunIntent,
  type RunLedger,
  type RunResult,
  type SqlQueryClient,
  type VerifiedModelConnection,
} from "@spineworkspace/cloudflare-adapters";

import type { RequestActor } from "./session";
import { getProviderCredential, listConnections } from "./store";
import { ownsTwinRun, selectOwnTwinRuns } from "../twin-home-model";

/**
 * Server-side wiring for the shared Twin.
 *
 * Everything authoritative is resolved here, on the server: the actor comes from
 * the verified session, the route inventory comes from tenant-held connections,
 * and credentials come from the connection's stored server reference. The
 * browser supplies a question and evidence, nothing else.
 */

const RUN_HISTORY_LIMIT = 20;

/**
 * Binding policy stamped on routes materialized for this surface. It is a
 * versioned identifier, not a grant: route admission still requires a
 * server-verified connection with a stored credential.
 */
const PLATFORM_TWIN_POLICY = { policyId: "platform-twin-default", policyRevision: "1" } as const;

let ledger: RunLedger | null = null;

/**
 * Durable when DATABASE_URL is configured, process-scoped otherwise. The chosen
 * durability is reported to the caller so the surface can say which one it is
 * instead of implying persistence it does not have.
 */
async function runLedger(): Promise<RunLedger> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return new InMemoryRunLedger();
  if (ledger) return ledger;

  try {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(connectionString);
    const client: SqlQueryClient = {
      async query(statement, params) {
        const rows = (await sql(statement as unknown as TemplateStringsArray, ...(params ?? []))) as Record<
          string,
          unknown
        >[];
        return { rows: Array.isArray(rows) ? rows : [] };
      },
    };
    ledger = new PostgresRunLedger(client);
    return ledger;
  } catch {
    return new InMemoryRunLedger();
  }
}

function toIntelligenceActor(actor: RequestActor): IntelligenceActor {
  return {
    principalId: actor.userId,
    tenantId: actor.tenantId,
    profile: actor.profile,
    roles: [actor.profile],
    via: actor.via === "api-key" ? "api-key" : "session",
  };
}

/**
 * Connections the tenant holds, with credential presence resolved server-side.
 * The credential value never leaves this module.
 */
function verifiedConnections(actor: IntelligenceActor): VerifiedModelConnection[] {
  return listConnections(actor.tenantId).map((connection) => {
    const credential = getProviderCredential(actor.tenantId, connection.provider);
    const selectedModel =
      connection.metadata.model ?? connection.metadata.model_id ?? connection.metadata.default_model;
    return {
      connectionId: connection.provider,
      providerId: connection.provider,
      ...(credential?.baseUrl ? { baseUrl: credential.baseUrl } : {}),
      hasCredential: Boolean(credential?.apiKey?.trim()) && connection.status === "connected",
      ...(selectedModel
        ? { allowedModelIds: selectedModel.split(",").map((id) => id.trim()).filter(Boolean) }
        : {}),
    };
  });
}

async function loadRoutes(actor: IntelligenceActor): Promise<RouteLoadResult> {
  const catalog = await loadModelsDevCatalog();
  if (!catalog) {
    return {
      ok: false,
      routes: [],
      reason: "catalog_unavailable",
      message: "The models.dev catalogue could not be reached, so model capabilities cannot be verified.",
    };
  }

  const connections = verifiedConnections(actor);
  if (connections.length === 0) {
    return {
      ok: false,
      routes: [],
      reason: "activation_required",
      message: "No model provider is connected for this tenant. Connect a provider to activate the Twin.",
    };
  }

  if (!connections.some((connection) => connection.hasCredential)) {
    return {
      ok: false,
      routes: [],
      reason: "credential_unavailable",
      message: "A provider is connected but has no stored server credential. Reconnect it to restore access.",
    };
  }

  const routes = buildRouteInventory({
    actor,
    catalog: catalog.catalog,
    catalogSource: "models.dev",
    connections,
    policy: PLATFORM_TWIN_POLICY,
  });

  if (routes.length === 0) {
    return {
      ok: false,
      routes: [],
      reason: "activation_required",
      message:
        "No routable model was found. Select a model on the connection that the models.dev catalogue lists for that provider.",
    };
  }

  return { ok: true, routes, catalogSource: "models.dev" };
}

function credentialResolver(actor: IntelligenceActor) {
  return (route: ModelRoute): ResolvedModelCredential | undefined => {
    const reference = route.connection_id;
    if (!reference) return undefined;
    const credential = getProviderCredential(actor.tenantId, reference);
    if (!credential?.apiKey?.trim()) return undefined;
    return {
      apiKey: credential.apiKey,
      ...(credential.baseUrl ? { baseUrl: credential.baseUrl } : {}),
    };
  };
}

export interface TwinRequestInput {
  question: string;
  intent?: RunIntent;
  workId?: string;
  anchors?: EvidenceAnchor[];
  maxOutputTokens?: number;
}

export async function executeTwinIntent(
  actor: RequestActor,
  input: TwinRequestInput
): Promise<RunResult> {
  const intelligenceActor = toIntelligenceActor(actor);

  return runIntelligence(
    {
      actor: intelligenceActor,
      ledger: await runLedger(),
      loadRoutes,
      resolveCredential: credentialResolver(intelligenceActor),
      env: process.env as Record<string, unknown>,
    },
    input
  );
}

export async function listTwinRuns(
  actor: RequestActor
): Promise<{ runs: IntelligenceRunRecord[]; durability: "durable" | "ephemeral" }> {
  const store = await runLedger();
  // The existing ledger returns a bounded tenant window. Personal Home may only
  // release this principal's records; an admin profile is not a sharing grant.
  // The UI labels this incomplete window rather than claiming all user history.
  const recentWindow = await store.list(actor.tenantId, RUN_HISTORY_LIMIT);
  const runs = selectOwnTwinRuns(actor, recentWindow);
  return { runs, durability: store.durable ? "durable" : "ephemeral" };
}

export async function getTwinRun(
  actor: RequestActor,
  runId: string
): Promise<{ run: IntelligenceRunRecord | null; durability: "durable" | "ephemeral" }> {
  const store = await runLedger();
  const run = await store.get(actor.tenantId, runId);
  return { run: ownsTwinRun(actor, run) ? run : null, durability: store.durable ? "durable" : "ephemeral" };
}
