import type { WorkbenchProjection } from "@spineworkspace/contracts";

/**
 * Select which account leads the header without changing KPI, signal, or work
 * meaning. Both the deep-link API and the Account 360 domain view use this so
 * a requested account is the one the screen names, while the composed story
 * stays intact.
 */
export function focusAccountProjection(
  projection: WorkbenchProjection,
  accountId: string | null | undefined
): WorkbenchProjection {
  if (!accountId) return projection;
  const index = projection.entities.findIndex(
    (entity) => entity.entityType === "account" && entity.entityId === accountId
  );
  if (index <= 0) return projection;
  const entities = projection.entities.slice();
  const [match] = entities.splice(index, 1);
  if (!match) return projection;
  entities.unshift(match);
  return { ...projection, entities };
}
