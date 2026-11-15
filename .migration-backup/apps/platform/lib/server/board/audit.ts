import "server-only";
import { configurationOwnerRequest } from "./configuration-owner";
import { BoardNotFoundError } from "./errors";
import type { AuditEvent, BoardActor } from "./types";

/** Scoped, append-only evidence read from the owner; the frontend cannot write audit claims. */
export async function listAudit(actor: BoardActor, request: Request, limit = 100): Promise<AuditEvent[]> {
  const result = await configurationOwnerRequest(actor, request, "/audit", "audit");
  return result.events.slice(0, Math.min(Math.max(limit, 1), 200));
}
export async function listAuditForTarget(actor: BoardActor, targetType: string, targetId: string, request: Request): Promise<AuditEvent[]> {
  if (targetType !== "config_version") throw new BoardNotFoundError("Only workspace configuration evidence is available here.");
  return (await configurationOwnerRequest(actor, request, `/versions/${encodeURIComponent(targetId)}/audit`, "audit")).events;
}
