import "server-only";

import { configurationOwnerRequest } from "./configuration-owner";
import type { BoardActor, ConfigActivationInput, ConfigVersion } from "./types";
export { canonicalJson, hashPayload, validatePayload } from "./config-rules";
export { BoardNotFoundError, BoardConflictError, BoardBlockedError } from "./errors";

// The Console owns no configuration database. Every command and independent
// observation is scoped and performed by the retained Tenants owner.
export async function listVersions(actor: BoardActor, request: Request): Promise<ConfigVersion[]> {
  return (await configurationOwnerRequest(actor, request, "/versions", "versions")).versions;
}
export async function getVersion(actor: BoardActor, id: string, request: Request): Promise<ConfigVersion | null> {
  return (await configurationOwnerRequest(actor, request, `/versions/${encodeURIComponent(id)}`, "version")).version;
}
export async function getActiveVersion(actor: BoardActor, request: Request): Promise<ConfigVersion | null> {
  return (await configurationOwnerRequest(actor, request, "/active", "active")).version;
}
export async function createDraft(actor: BoardActor, payload: Record<string, unknown>, request: Request): Promise<ConfigVersion> {
  return (await configurationOwnerRequest(actor, request, "/drafts", "version", { payload })).version;
}
export async function validateVersion(actor: BoardActor, id: string, request: Request) {
  return configurationOwnerRequest(actor, request, `/versions/${encodeURIComponent(id)}/validate`, "validate", {});
}
export async function previewImpact(actor: BoardActor, id: string, request: Request) {
  return (await configurationOwnerRequest(actor, request, `/versions/${encodeURIComponent(id)}/impact`, "impact")).preview;
}
export async function activateVersion(actor: BoardActor, id: string, input: ConfigActivationInput, request: Request) {
  return configurationOwnerRequest(actor, request, `/versions/${encodeURIComponent(id)}/apply`, "apply", input);
}
export async function observeActive(actor: BoardActor, request: Request) {
  return configurationOwnerRequest(actor, request, "/observe", "observe", {});
}
export async function rollbackTo(actor: BoardActor, id: string, request: Request): Promise<ConfigVersion> {
  return (await configurationOwnerRequest(actor, request, `/versions/${encodeURIComponent(id)}/rollback`, "version", {})).version;
}
