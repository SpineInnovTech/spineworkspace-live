import { z } from "zod";
import { Hono } from "hono";
import { canonicalDomainIds, MANAGED_DOMAIN_CATALOG } from "@spineworkspace/workbench-config";
import { workbenchRelationalStore, type NeonWorkbenchBindings } from "./relational-store-binding";

type Bindings = NeonWorkbenchBindings & { SERVICE_SECRET?: string };
/** Private owner read: no active-context, browser hints, or legacy revision-zero rows. */
export const workDomainAuthorityRoutes = new Hono<{ Bindings: Bindings }>();
workDomainAuthorityRoutes.post("/v1/authority/work/:workId/domain", async (c) => {
  c.header("Cache-Control", "private, no-store");
  if (!c.env.SERVICE_SECRET || c.req.header("x-service-secret") !== c.env.SERVICE_SECRET)
    return c.json({ error: "forbidden" }, 403);
  const tenant = c.req.header("x-tenant-id"),
    workspace = c.req.header("x-workspace-id"),
    actor = c.req.header("x-actor-id"),
    work = c.req.param("workId");
  if (
    !tenant ||
    !workspace ||
    !actor ||
    !work ||
    [tenant, workspace, actor, work].some((value) => value.length > 240) ||
    new URL(c.req.url).search
  )
    return c.json({ error: "invalid_scope" }, 400);
  if (c.req.header("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return c.json({ error: "json_required" }, 415);
  let target: z.infer<typeof targetSchema>;
  try {
    target = await readTarget(c.req.raw);
  } catch {
    return c.json({ error: "work_target_invalid" }, 400);
  }
  try {
    const binding = workbenchRelationalStore(c.env);
    const rows = await binding.adapter.query<WorkTargetRow>(
      `SELECT w.work_id,w.tenant_id,w.workspace_id,w.owner_id,w.related_entity_ids,
        w.context_contract->>'department' AS department,w.write_revision,w.write_intent_id,
        e.canonical_id,e.version AS entity_version,e.domain AS entity_domain,
        e.source_connector,e.source_record_id,i.event_id,i.event_hash
       FROM spine.work_records w
       JOIN public.spine_entities e ON e.tenant_id=w.tenant_id AND e.canonical_id=$5
         AND e.entity_type='Account' AND e.valid_until IS NULL
       JOIN spine.canonical_intake_events i ON i.tenant_id=e.tenant_id AND i.workspace_id=w.workspace_id
         AND i.canonical_id=e.canonical_id AND i.entity_id=e.id AND i.entity_version=e.version
         AND i.entity_type=e.entity_type
       WHERE w.tenant_id=$1 AND w.workspace_id=$2 AND w.work_id=$3 AND w.owner_id=$4
         AND w.status NOT IN ('completed','verified','cancelled')`,
      [tenant, workspace, work, actor, target.entityId]
    );
    const row = rows[0];
    if (
      rows.length !== 1 ||
      !row ||
      row.tenant_id !== tenant ||
      row.workspace_id !== workspace ||
      row.work_id !== work ||
      row.owner_id !== actor
    )
      return c.json({ error: "work_domain_not_found" }, 404);
    const domain =
      typeof row.department === "string" ? canonicalDomainIds([row.department])[0] : undefined;
    const revision = Number(row.write_revision);
    if (
      !domain ||
      !MANAGED_DOMAIN_CATALOG.some((item) => item.id === domain) ||
      !Number.isSafeInteger(revision) ||
      revision <= 0 ||
      typeof row.write_intent_id !== "string" ||
      !row.write_intent_id ||
      row.write_intent_id.length > 240
    )
      return c.json({ error: "work_domain_unattributed" }, 409);
    const entityDomain =
      typeof row.entity_domain === "string"
        ? canonicalDomainIds([row.entity_domain])[0]
        : undefined;
    const entityVersion = Number(row.entity_version);
    let relations: unknown = row.related_entity_ids;
    if (typeof relations === "string") {
      try {
        relations = JSON.parse(relations);
      } catch {
        relations = null;
      }
    }
    if (
      !Array.isArray(relations) ||
      !relations.every((id) => typeof id === "string") ||
      !relations.includes(target.entityId) ||
      entityDomain !== domain ||
      row.canonical_id !== target.entityId ||
      !Number.isSafeInteger(entityVersion) ||
      entityVersion < 1 ||
      row.source_connector !== target.provider ||
      row.source_record_id !== target.providerRecordId ||
      !/^[a-f0-9]{64}$/.test(row.event_id) ||
      !/^[a-f0-9]{64}$/.test(row.event_hash)
    )
      return c.json({ error: "work_target_unattributed" }, 409);
    if (
      target.provider === "hubspot" &&
      (row.event_id !== target.personalIntake.eventId ||
        row.event_hash !== target.personalIntake.eventHash ||
        entityVersion !== target.personalIntake.entityVersion)
    )
      return c.json({ error: "work_target_unattributed" }, 409);
    return c.json({
      scope: { tenantId: tenant, workspaceId: workspace },
      authority: {
        version: 1,
        source: "spine.work_records",
        workId: work,
        domainId: domain,
        revision,
        writeIntentId: row.write_intent_id,
        target: {
          capabilityId: target.capabilityId,
          canonicalId: row.canonical_id,
          entityVersion,
          domainId: entityDomain,
          provider: row.source_connector,
          providerRecordId: row.source_record_id,
          intakeEventId: row.event_id,
          intakeEventHash: row.event_hash,
          ...(target.provider === "hubspot" ? { personalIntake: target.personalIntake } : {}),
        },
      },
    });
  } catch {
    return c.json({ error: "work_domain_unavailable" }, 503);
  }
});

interface WorkTargetRow {
  work_id: string;
  tenant_id: string;
  workspace_id: string;
  owner_id: string;
  related_entity_ids: unknown;
  department: unknown;
  write_revision: unknown;
  write_intent_id: unknown;
  canonical_id: string;
  entity_version: unknown;
  entity_domain: unknown;
  source_connector: string;
  source_record_id: string;
  event_id: string;
  event_hash: string;
}

/** An internal caller may select a target; only the canonical join can attribute it. */
async function readTarget(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("missing_body");
  const deadline = AbortSignal.timeout(5_000);
  const cancel = () => {
    void reader.cancel().catch(() => undefined);
  };
  deadline.addEventListener("abort", cancel, { once: true });
  try {
    const parts: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (deadline.aborted) throw new Error("body_timeout");
      if (done) break;
      length += value.byteLength;
      if (length > 4096) throw new Error("body_too_large");
      parts.push(value);
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const part of parts) {
      bytes.set(part, offset);
      offset += part.byteLength;
    }
    const body: unknown = JSON.parse(
      new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes)
    );
    return targetSchema.parse(body);
  } finally {
    deadline.removeEventListener("abort", cancel);
    cancel();
  }
}

const targetText = z.string().trim().min(1).max(240);
const targetBase = {
  capabilityId: z.literal("crm.account.update"),
  entityId: targetText,
  providerRecordId: targetText,
};
const targetSchema = z.discriminatedUnion("provider", [
  z.object({ ...targetBase, provider: z.literal("salesforce") }).strict(),
  z
    .object({
      ...targetBase,
      provider: z.literal("hubspot"),
      personalIntake: z
        .object({
          activationId: z.string().uuid(),
          grantId: z.string().uuid(),
          intentId: z.string().uuid(),
          intentVersion: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
          portalId: z.string().regex(/^[1-9][0-9]{0,19}$/),
          cacheEntityId: targetText,
          eventId: z.string().regex(/^[a-f0-9]{64}$/),
          eventHash: z.string().regex(/^[a-f0-9]{64}$/),
          entityVersion: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
        })
        .strict(),
    })
    .strict(),
]);
